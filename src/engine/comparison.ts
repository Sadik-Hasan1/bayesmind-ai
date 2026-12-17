/**
 * comparison.ts — Compare exact and approximate inference results.
 *
 * Computes the absolute error ε = |P_exact − P_approx| for each state
 * of the query variable.
 *
 * NOTE: Approximate inference is stochastic. A larger sample count
 * generally reduces variance but does NOT guarantee monotonically
 * decreasing error for every individual run. Use this comparison
 * to illustrate convergence behaviour, not to make guarantees.
 */

import type {
  Evidence,
  InferenceComparison,
  SampleSize,
  StateComparison,
  VariableId,
} from './types.ts';
import { BayesianNetwork } from './BayesianNetwork.ts';
import { exactInference } from './ExactInference.ts';
import { approximateInference } from './ApproximateInference.ts';

/**
 * Run both exact and approximate inference for the same query and
 * return a structured comparison including per-state absolute errors.
 *
 * @param network       A validated BayesianNetwork instance
 * @param queryVariable The variable to query
 * @param evidence      Observed evidence
 * @param sampleCount   Sample count for approximate inference
 * @param seed          RNG seed for reproducibility (default: 42)
 */
export function compareInference(
  network: BayesianNetwork,
  queryVariable: VariableId,
  evidence: Evidence,
  sampleCount: SampleSize,
  seed = 42,
): InferenceComparison {
  const exactResult = exactInference(network, queryVariable, evidence);
  const approxResult = approximateInference(
    network,
    queryVariable,
    evidence,
    sampleCount,
    seed,
  );

  const queryStates = network.getStates(queryVariable);

  // Per-state comparison with absolute error
  const stateComparisons: StateComparison[] = queryStates.map(state => {
    const exactProb = exactResult.posterior[state] ?? 0;
    const approxProb = approxResult.posterior[state] ?? 0;
    const absoluteError = Math.abs(exactProb - approxProb);

    return {
      state,
      exactProbability: exactProb,
      approximateProbability: approxProb,
      absoluteError,
    };
  });

  // Max absolute error across all states
  const maxAbsoluteError = Math.max(
    ...stateComparisons.map(c => c.absoluteError),
  );

  // Sanity check sums
  const exactSum = queryStates.reduce(
    (sum, s) => sum + (exactResult.posterior[s] ?? 0), 0,
  );
  const approximateSum = queryStates.reduce(
    (sum, s) => sum + (approxResult.posterior[s] ?? 0), 0,
  );

  return {
    queryVariable,
    evidence,
    sampleCount,
    seed,
    stateComparisons,
    maxAbsoluteError,
    exactSum,
    approximateSum,
  };
}

/**
 * Run comparisons across multiple sample sizes for the same query.
 * Useful for plotting a convergence chart.
 *
 * Returns one InferenceComparison per sample size, in ascending order.
 * NOTE: Results are stochastic — apparent non-monotonicity between runs
 * is expected and does not indicate a bug.
 */
export function compareAcrossSampleSizes(
  network: BayesianNetwork,
  queryVariable: VariableId,
  evidence: Evidence,
  sampleSizes: SampleSize[],
  seed = 42,
): InferenceComparison[] {
  return [...sampleSizes]
    .sort((a, b) => a - b)
    .map(n => compareInference(network, queryVariable, evidence, n, seed));
}
