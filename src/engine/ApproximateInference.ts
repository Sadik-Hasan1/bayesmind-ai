/**
 * ApproximateInference.ts — Likelihood Weighting for discrete Bayesian Networks.
 *
 * Algorithm: LIKELIHOOD-WEIGHTING (a.k.a. WEIGHTED-SAMPLE)
 * Reference: Russell & Norvig (2020), Artificial Intelligence: A Modern Approach
 *            (4th ed., Ch. 13, ~p. 534). Pearson.
 *
 * HOW IT WORKS:
 * Generate N weighted samples. In each sample, variables are assigned in
 * TOPOLOGICAL ORDER (parents before children):
 *
 *   - If a variable is OBSERVED (in evidence):
 *       Fix it to its observed value.
 *       Multiply the sample weight by P(observed value | parents).
 *
 *   - If a variable is HIDDEN (not in evidence):
 *       Sample it randomly from P(variable | parents).
 *
 * After N samples, estimate the posterior by computing the weighted fraction
 * of samples where the query variable takes each state.
 *
 * CONVERGENCE NOTE:
 * Results converge in probability to the exact answer as N → ∞ (Law of Large
 * Numbers). Convergence is probabilistic — a single run is not guaranteed to
 * be monotonically more accurate as N increases. For reproducibility, provide
 * a seed value. Different seeds will produce different (but valid) estimates.
 *
 * SEEDED RNG:
 * JavaScript's Math.random() cannot be seeded. We use a simple, fast
 * Mulberry32 PRNG (32-bit) which is deterministic given a seed. This is
 * sufficient for educational purposes and reproducible demonstrations.
 * It is NOT cryptographically secure.
 */

import type {
  ApproximateInferenceResult,
  Evidence,
  PosteriorDistribution,
  SampleSize,
  State,
  VariableId,
} from './types.ts';
import { BayesianNetwork } from './BayesianNetwork.ts';
import { VALID_SAMPLE_SIZES } from './types.ts';

// ── Seeded pseudo-random number generator ─────────────────────────────────────

/**
 * Mulberry32 PRNG — returns a function that generates uniform [0, 1) values.
 * Given the same seed, the sequence is fully deterministic.
 *
 * Reference: https://github.com/bryc/code/blob/master/jshash/PRNGs.md
 */
function createSeededRNG(seed: number): () => number {
  let s = seed >>> 0; // ensure 32-bit unsigned
  return function (): number {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

// ── Sampling helpers ──────────────────────────────────────────────────────────

/**
 * Sample a discrete variable from a probability distribution.
 *
 * Uses the inverse CDF method (alias: roulette wheel selection):
 *   Draw a uniform random number u in [0, 1).
 *   Walk through states, accumulating probability.
 *   Return the state when the cumulative probability exceeds u.
 *
 * @param distribution  Map from state → probability (must sum to ~1.0)
 * @param rng           Seeded random number generator
 * @returns             A sampled state
 */
function sampleFromDistribution(
  distribution: Record<State, number>,
  rng: () => number,
): State {
  const u = rng();
  let cumulative = 0;
  const entries = Object.entries(distribution);

  for (let i = 0; i < entries.length; i++) {
    const [state, prob] = entries[i]!;
    cumulative += prob;
    if (u < cumulative) return state;
  }

  // Numerical safety fallback: return the last state if rounding causes overshoot
  return entries[entries.length - 1]![0];
}

// ── Weighted sample generation ────────────────────────────────────────────────

/**
 * Generate a single weighted sample from the network.
 *
 * Variables are processed in topological order (parents before children).
 * Evidence variables are fixed; hidden variables are sampled.
 *
 * Returns:
 *   - sample: A complete assignment of all variables.
 *   - weight: The likelihood of the evidence given this sample.
 */
function weightedSample(
  network: BayesianNetwork,
  evidence: Evidence,
  rng: () => number,
): { sample: Evidence; weight: number } {
  let weight = 1.0;
  const sample: Evidence = {};

  // Process every variable in topological order — parents are always assigned first
  for (const varId of network.getVariableIds()) {
    // Build the parent assignment from the sample already computed so far
    const parentAssignment: Evidence = {};
    for (const parentId of network.getNode(varId).parents) {
      // Parent must already be assigned (topological order guarantees this)
      parentAssignment[parentId] = sample[parentId]!;
    }

    if (evidence[varId] !== undefined) {
      // ── Evidence variable: fix to observed value ──────────────────────────
      const observedState = evidence[varId]!;
      sample[varId] = observedState;

      // Update weight by the likelihood of this observation given its parents
      // For root nodes (no parents), this is just the prior P(observed)
      const likelihood = network.getConditionalProbability(
        varId,
        observedState,
        parentAssignment,
      );

      if (likelihood === undefined || likelihood === 0) {
        // This evidence state is impossible given the parents — zero-weight sample
        weight = 0;
        // Still assign remaining variables to avoid undefined sample entries
      } else {
        weight *= likelihood;
      }
    } else {
      // ── Hidden variable: sample from P(var | parents) ─────────────────────
      const cptRow = network.getCPTRow(varId, parentAssignment);

      if (cptRow === undefined) {
        // No matching CPT row — this should not happen in a validated network
        // but guard defensively
        const states = network.getStates(varId);
        sample[varId] = states[0]!; // fallback to first state
      } else {
        sample[varId] = sampleFromDistribution(cptRow.probabilities, rng);
      }
    }
  }

  return { sample, weight };
}

// ── Public inference function ─────────────────────────────────────────────────

/**
 * Estimate the posterior distribution P(queryVariable | evidence)
 * using Likelihood Weighting.
 *
 * @param network       A validated BayesianNetwork instance
 * @param queryVariable The variable ID to query
 * @param evidence      Observed variable assignments
 * @param sampleCount   Number of samples to generate (1000 | 5000 | 10000 | 50000)
 * @param seed          Random seed for reproducibility (default: 42)
 * @returns             ApproximateInferenceResult with estimated posterior
 *
 * @throws Error if queryVariable does not exist in the network
 * @throws Error if evidence contains invalid variable IDs or state values
 * @throws Error if sampleCount is not one of the valid options
 */
export function approximateInference(
  network: BayesianNetwork,
  queryVariable: VariableId,
  evidence: Evidence,
  sampleCount: SampleSize,
  seed = 42,
): ApproximateInferenceResult {
  // ── Validate inputs ────────────────────────────────────────────────────────

  if (!network.hasNode(queryVariable)) {
    throw new Error(
      `Approximate inference error: Query variable "${queryVariable}" ` +
      `does not exist in the network.`,
    );
  }

  const evidenceErrors = network.validateEvidence(evidence);
  if (evidenceErrors.length > 0) {
    throw new Error(
      `Approximate inference error — Invalid evidence:\n  ${evidenceErrors.join('\n  ')}`,
    );
  }

  if (evidence[queryVariable] !== undefined) {
    throw new Error(
      `Approximate inference error: Query variable "${queryVariable}" ` +
      `cannot also appear in the evidence.`,
    );
  }

  if (!(VALID_SAMPLE_SIZES as number[]).includes(sampleCount)) {
    throw new Error(
      `Approximate inference error: sampleCount must be one of ` +
      `[${VALID_SAMPLE_SIZES.join(', ')}], got ${sampleCount}.`,
    );
  }

  // ── Accumulate weighted votes ──────────────────────────────────────────────

  const queryStates = network.getStates(queryVariable);
  const weightedCounts = new Map<State, number>(queryStates.map(s => [s, 0]));

  const rng = createSeededRNG(seed);
  let totalWeight = 0;

  for (let i = 0; i < sampleCount; i++) {
    const { sample, weight } = weightedSample(network, evidence, rng);

    if (weight > 0) {
      totalWeight += weight;
      const queryState = sample[queryVariable];
      if (queryState !== undefined) {
        weightedCounts.set(
          queryState,
          (weightedCounts.get(queryState) ?? 0) + weight,
        );
      }
    }
  }

  // ── Handle degenerate case: total weight is zero ───────────────────────────

  if (totalWeight === 0) {
    // All samples had zero weight — the evidence is likely impossible under this model
    const uniformProb = 1 / queryStates.length;
    const uniformPosterior: PosteriorDistribution = {};
    for (const state of queryStates) {
      uniformPosterior[state] = uniformProb;
    }

    return {
      queryVariable,
      evidence,
      posterior: uniformPosterior,
      sampleCount,
      seed,
      totalWeight: 0,
      isValid: false,
      explanation:
        `All ${sampleCount} samples had zero weight. ` +
        `The evidence may be impossible under this model. ` +
        `A uniform distribution is returned as a safe fallback.`,
    };
  }

  // ── Compute normalised posterior ───────────────────────────────────────────

  const posterior: PosteriorDistribution = {};
  for (const state of queryStates) {
    posterior[state] = (weightedCounts.get(state) ?? 0) / totalWeight;
  }

  // ── Build explanation ──────────────────────────────────────────────────────

  const evidenceStr = Object.entries(evidence)
    .map(([k, v]) => `${k}=${v}`)
    .join(', ') || 'none (prior query)';

  const posteriorStr = queryStates
    .map(s => `P(${s}) ≈ ${((posterior[s] ?? 0) * 100).toFixed(2)}%`)
    .join(', ');

  const explanation =
    `Approximate inference (likelihood weighting, N=${sampleCount}, seed=${seed}) ` +
    `for P(${queryVariable} | ${evidenceStr}). ` +
    `Result: ${posteriorStr}. Total weight: ${totalWeight.toFixed(6)}. ` +
    `NOTE: This is a stochastic estimate. Re-running with a different seed ` +
    `will produce different values. Results converge toward the exact answer ` +
    `as N → ∞ but convergence is probabilistic, not monotonic per run.`;

  return {
    queryVariable,
    evidence,
    posterior,
    sampleCount,
    seed,
    totalWeight,
    isValid: true,
    explanation,
  };
}
