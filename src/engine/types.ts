/**
 * types.ts — Core TypeScript interfaces for the BayesMind AI inference engine.
 *
 * All types are defined strictly (no `any`) and are reusable across
 * BayesianNetwork, ExactInference, and ApproximateInference modules.
 */

// ── Variable states ──────────────────────────────────────────────────────────

/**
 * A single discrete state that a variable can take.
 * Example: 'High', 'Low', 'Pass', 'Fail', 'Good', 'Poor'
 */
export type State = string;

/**
 * A variable's unique identifier within the network.
 * Example: 'Attendance', 'StudyHours', 'PreviousGrade', 'Performance'
 */
export type VariableId = string;

// ── CPT types ────────────────────────────────────────────────────────────────

/**
 * A single row in a Conditional Probability Table.
 *
 * Maps each parent variable to its current state (the conditioning context),
 * then maps each child state to its conditional probability.
 *
 * Example for P(Performance | Attendance=High, StudyHours=High, PreviousGrade=Good):
 * {
 *   parentStates: { Attendance: 'High', StudyHours: 'High', PreviousGrade: 'Good' },
 *   probabilities: { Pass: 0.90, Fail: 0.10 }
 * }
 */
export interface CPTRow {
  /** The parent variable assignments that condition this row. Empty for root nodes. */
  parentStates: Record<VariableId, State>;
  /**
   * Probability distribution over the child node's states.
   * Must sum to 1.0 within floating-point tolerance.
   * All values must be in [0, 1].
   */
  probabilities: Record<State, number>;
}

/**
 * The full Conditional Probability Table for one node.
 * For root nodes (no parents), there is exactly one row with parentStates = {}.
 */
export type CPT = CPTRow[];

// ── Network node ─────────────────────────────────────────────────────────────

/**
 * A single node in a Bayesian Network.
 */
export interface BayesianNode {
  /** Unique identifier for this variable (e.g. 'Attendance') */
  id: VariableId;
  /** Human-readable display name (e.g. 'Class Attendance') */
  label: string;
  /** All possible discrete states this variable can take */
  states: State[];
  /**
   * IDs of parent nodes. Empty array means this is a root node
   * (unconditional prior probability).
   *
   * MODELLING NOTE: In the Student Performance network, Attendance,
   * StudyHours, and PreviousGrade are all root nodes with no parents.
   * This encodes the simplifying assumption that these three variables
   * are mutually marginally independent. This is a deliberate academic
   * simplification — in reality these variables may be correlated.
   */
  parents: VariableId[];
  /** The full CPT for this node */
  cpt: CPT;
}

// ── Evidence ─────────────────────────────────────────────────────────────────

/**
 * Observed evidence: a partial assignment of variables to their known states.
 * Unmentioned variables are treated as hidden (marginalised over).
 *
 * Example: { Attendance: 'High', StudyHours: 'Low' }
 */
export type Evidence = Record<VariableId, State>;

// ── Inference results ─────────────────────────────────────────────────────────

/**
 * A normalised probability distribution over all states of the query variable.
 * All values must sum to 1.0 and be in [0, 1].
 *
 * Example: { Pass: 0.72, Fail: 0.28 }
 */
export type PosteriorDistribution = Record<State, number>;

/**
 * Result returned by the Exact Inference engine.
 *
 * IMPORTANT ACCURACY NOTE:
 * "Exact" means mathematically exact relative to the defined Bayesian model
 * and its CPT parameters. It does NOT mean the result is a guaranteed
 * real-world prediction. Accuracy depends entirely on how well the
 * model and CPT values reflect reality.
 */
export interface ExactInferenceResult {
  /** The variable being queried */
  queryVariable: VariableId;
  /** The observed evidence used in the query */
  evidence: Evidence;
  /** Normalised posterior distribution over the query variable's states */
  posterior: PosteriorDistribution;
  /** Raw (unnormalised) probability weights before normalisation */
  rawWeights: Record<State, number>;
  /** The normalisation constant (total probability mass of the evidence) */
  normalisationConstant: number;
  /** True if all evidence variables had valid matching CPT rows */
  isValid: boolean;
  /** Human-readable explanation of the query result */
  explanation: string;
}

/**
 * Result returned by the Approximate Inference engine (Likelihood Weighting).
 *
 * NOTE: Approximate results are stochastic — re-running with a different seed
 * will produce different values. Results converge toward the exact answer as
 * sample count N increases, but convergence is probabilistic, not guaranteed
 * to be monotonic for any single run.
 */
export interface ApproximateInferenceResult {
  /** The variable being queried */
  queryVariable: VariableId;
  /** The observed evidence used in the query */
  evidence: Evidence;
  /** Estimated posterior distribution over the query variable's states */
  posterior: PosteriorDistribution;
  /** Number of samples generated */
  sampleCount: number;
  /** The random seed used (for reproducibility) */
  seed: number;
  /** Sum of all sample weights (useful for diagnosing degeneracy) */
  totalWeight: number;
  /** True if inference completed successfully */
  isValid: boolean;
  /** Human-readable note about the approximation */
  explanation: string;
}

// ── Comparison result ─────────────────────────────────────────────────────────

/**
 * Per-state comparison between exact and approximate inference.
 */
export interface StateComparison {
  state: State;
  exactProbability: number;
  approximateProbability: number;
  /**
   * Absolute error: ε = |P_exact − P_approx|
   * This measures how far the approximation is from the exact model answer.
   */
  absoluteError: number;
}

/**
 * Full comparison result between exact and approximate inference for a query.
 */
export interface InferenceComparison {
  queryVariable: VariableId;
  evidence: Evidence;
  sampleCount: number;
  seed: number;
  /** Per-state breakdown */
  stateComparisons: StateComparison[];
  /** Maximum absolute error across all states */
  maxAbsoluteError: number;
  /** Sum of exact probabilities (should be 1.0 ± ε_float) */
  exactSum: number;
  /** Sum of approximate probabilities (should be 1.0 ± ε_approx) */
  approximateSum: number;
}

// ── Supported sample sizes ────────────────────────────────────────────────────

/**
 * Valid configurable sample sizes for Likelihood Weighting.
 * Larger values reduce variance but increase computation time.
 */
export type SampleSize = 1000 | 5000 | 10000 | 50000;

export const VALID_SAMPLE_SIZES: SampleSize[] = [1000, 5000, 10000, 50000];
