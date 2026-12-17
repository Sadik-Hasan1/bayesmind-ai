/**
 * ExactInference.ts — Inference by enumeration for discrete Bayesian Networks.
 *
 * Algorithm: ENUMERATION-ASK
 * Reference: Russell & Norvig (2020), Artificial Intelligence: A Modern Approach
 *            (4th ed., Ch. 13, ~p. 528). Pearson.
 *
 * HOW IT WORKS:
 * To answer P(QueryVar | evidence), enumerate all complete assignments of
 * all variables. For each assignment consistent with the evidence, compute
 * the joint probability using the network factorization:
 *
 *   P(x₁, x₂, ..., xₙ) = ∏ᵢ P(xᵢ | parents(xᵢ))
 *
 * Sum the joint probabilities grouped by the query variable's state,
 * then normalize so they sum to 1.
 *
 * ACCURACY NOTE:
 * "Exact" means the result is the mathematically correct answer given
 * the defined model (network structure + CPT values). It is NOT a claim
 * of real-world predictive accuracy, which depends entirely on how well
 * the model and its illustrative parameters reflect reality.
 *
 * TIME COMPLEXITY: O(d^n) where d = max states per variable, n = hidden vars.
 * For our 4-variable binary network this is at most 2⁴ = 16 complete assignments — trivial.
 */

import type {
  Evidence,
  ExactInferenceResult,
  PosteriorDistribution,
  State,
  VariableId,
} from './types.ts';
import { BayesianNetwork } from './BayesianNetwork.ts';

// ── Core enumeration ──────────────────────────────────────────────────────────

/**
 * Recursively enumerate all complete variable assignments, accumulating
 * weighted probability for each state of the query variable.
 *
 * @param network       The Bayesian Network
 * @param variables     Remaining variables to assign (in topological order)
 * @param currentAssign The current partial variable assignment
 * @param evidence      Observed evidence (must be respected)
 * @param queryVariable The variable we are computing the posterior for
 * @param accumulator   Mutable map from query state → accumulated probability
 */
function enumerateAll(
  network: BayesianNetwork,
  variables: VariableId[],
  currentAssign: Evidence,
  evidence: Evidence,
  queryVariable: VariableId,
  accumulator: Map<State, number>,
): void {
  // Base case: all variables assigned — compute joint probability contribution
  if (variables.length === 0) {
    // Joint probability = ∏ᵢ P(xᵢ | parents(xᵢ)) for this complete assignment
    let jointProb = 1.0;

    for (const varId of network.getVariableIds()) {
      // Build the parent assignment for this variable from the current full assignment
      const parentAssignment: Evidence = {};
      for (const parentId of network.getNode(varId).parents) {
        parentAssignment[parentId] = currentAssign[parentId]!;
      }

      const prob = network.getConditionalProbability(
        varId,
        currentAssign[varId]!,
        parentAssignment,
      );

      if (prob === undefined) {
        // This assignment is inconsistent with the CPT — skip it
        return;
      }

      jointProb *= prob;

      // Early exit: if probability collapses to zero, no need to continue
      if (jointProb === 0) return;
    }

    // Add contribution to the query variable's state bucket
    const queryState = currentAssign[queryVariable]!;
    accumulator.set(queryState, (accumulator.get(queryState) ?? 0) + jointProb);
    return;
  }

  // Recursive case: assign the next variable
  const [currentVar, ...remainingVars] = variables;

  if (evidence[currentVar!] !== undefined) {
    // Variable is observed: fix it to its evidence value and recurse
    enumerateAll(
      network,
      remainingVars,
      { ...currentAssign, [currentVar!]: evidence[currentVar!]! },
      evidence,
      queryVariable,
      accumulator,
    );
  } else {
    // Variable is hidden: iterate over all its states
    for (const state of network.getStates(currentVar!)) {
      enumerateAll(
        network,
        remainingVars,
        { ...currentAssign, [currentVar!]: state },
        evidence,
        queryVariable,
        accumulator,
      );
    }
  }
}

// ── Public inference function ─────────────────────────────────────────────────

/**
 * Compute the exact posterior distribution P(queryVariable | evidence)
 * using inference by enumeration.
 *
 * @param network       A validated BayesianNetwork instance
 * @param queryVariable The variable ID to query (must exist in the network)
 * @param evidence      Observed variable assignments (may be empty = prior query)
 * @returns             ExactInferenceResult with normalised posterior
 *
 * @throws Error if queryVariable does not exist in the network
 * @throws Error if evidence contains invalid variable IDs or state values
 */
export function exactInference(
  network: BayesianNetwork,
  queryVariable: VariableId,
  evidence: Evidence,
): ExactInferenceResult {
  // ── Validate inputs ────────────────────────────────────────────────────────

  if (!network.hasNode(queryVariable)) {
    throw new Error(
      `Exact inference error: Query variable "${queryVariable}" ` +
      `does not exist in the network.`,
    );
  }

  const evidenceErrors = network.validateEvidence(evidence);
  if (evidenceErrors.length > 0) {
    throw new Error(
      `Exact inference error — Invalid evidence:\n  ${evidenceErrors.join('\n  ')}`,
    );
  }

  // The query variable must NOT be in the evidence
  if (evidence[queryVariable] !== undefined) {
    throw new Error(
      `Exact inference error: Query variable "${queryVariable}" ` +
      `cannot also appear in the evidence.`,
    );
  }

  // ── Run enumeration ────────────────────────────────────────────────────────

  const queryStates = network.getStates(queryVariable);
  const accumulator = new Map<State, number>(queryStates.map(s => [s, 0]));

  enumerateAll(
    network,
    network.getVariableIds(),   // Start with all variables in topological order
    {},                          // Empty current assignment
    evidence,
    queryVariable,
    accumulator,
  );

  // ── Compute normalisation constant ─────────────────────────────────────────

  // normalisationConstant = P(evidence) = sum of unnormalised weights
  let normalisationConstant = 0;
  for (const weight of accumulator.values()) {
    normalisationConstant += weight;
  }

  // ── Handle impossible evidence ─────────────────────────────────────────────

  if (normalisationConstant === 0) {
    // The evidence is impossible under this model — no assignment is consistent.
    // Return a uniform distribution and flag as invalid rather than dividing by zero.
    const uniformProb = 1 / queryStates.length;
    const uniformPosterior: PosteriorDistribution = {};
    const rawWeights: Record<State, number> = {};
    for (const state of queryStates) {
      uniformPosterior[state] = uniformProb;
      rawWeights[state] = 0;
    }

    return {
      queryVariable,
      evidence,
      posterior: uniformPosterior,
      rawWeights,
      normalisationConstant: 0,
      isValid: false,
      explanation:
        `The observed evidence has probability 0 under this model. ` +
        `This may indicate a CPT gap or logically impossible evidence. ` +
        `A uniform distribution is returned as a safe fallback.`,
    };
  }

  // ── Normalize ──────────────────────────────────────────────────────────────

  const posterior: PosteriorDistribution = {};
  const rawWeights: Record<State, number> = {};

  for (const state of queryStates) {
    const raw = accumulator.get(state) ?? 0;
    rawWeights[state] = raw;
    posterior[state] = raw / normalisationConstant;
  }

  // ── Build explanation ──────────────────────────────────────────────────────

  const evidenceStr = Object.entries(evidence)
    .map(([k, v]) => `${k}=${v}`)
    .join(', ') || 'none (prior query)';

  const posteriorStr = queryStates
    .map(s => `P(${s}) = ${(posterior[s]! * 100).toFixed(2)}%`)
    .join(', ');

  const explanation =
    `Exact inference (by enumeration) for P(${queryVariable} | ${evidenceStr}). ` +
    `Result: ${posteriorStr}. ` +
    `Normalisation constant P(evidence) = ${normalisationConstant.toFixed(8)}. ` +
    `NOTE: This result is exact relative to the defined model and its illustrative ` +
    `CPT parameters — not a guaranteed real-world prediction.`;

  return {
    queryVariable,
    evidence,
    posterior,
    rawWeights,
    normalisationConstant,
    isValid: true,
    explanation,
  };
}

// ── Convenience helper ────────────────────────────────────────────────────────

/**
 * Convenience function: returns just the normalised probability of one state
 * of the query variable given evidence.
 *
 * Example:
 *   getProbability(network, 'Performance', 'Pass', { Attendance: 'High' })
 *   // → 0.6183...
 */
export function getProbability(
  network: BayesianNetwork,
  queryVariable: VariableId,
  queryState: State,
  evidence: Evidence,
): number {
  const result = exactInference(network, queryVariable, evidence);
  return result.posterior[queryState] ?? 0;
}
