/**
 * index.ts — Public API for the BayesMind AI Bayesian Inference Engine.
 *
 * Import from this file in UI components and tests:
 *   import { studentNetwork, exactInference, approximateInference } from '../engine'
 */

// Core types
export type {
  BayesianNode,
  CPT,
  CPTRow,
  Evidence,
  ExactInferenceResult,
  ApproximateInferenceResult,
  InferenceComparison,
  PosteriorDistribution,
  SampleSize,
  State,
  StateComparison,
  VariableId,
} from './types.ts';

export { VALID_SAMPLE_SIZES } from './types.ts';

// Network class
export { BayesianNetwork } from './BayesianNetwork.ts';

// Pre-built student network
export {
  studentNetwork,
  STUDENT_VARIABLES,
  STUDENT_STATES,
} from './studentNetwork.ts';

// Inference algorithms
export { exactInference, getProbability } from './ExactInference.ts';
export { approximateInference } from './ApproximateInference.ts';

// Comparison utilities
export { compareInference, compareAcrossSampleSizes } from './comparison.ts';

export {
  empiricalStudentNetwork,
  EMPIRICAL_THRESHOLDS,
  EMPIRICAL_VARIABLES,
} from "./empiricalStudentNetwork.ts";
