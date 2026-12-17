/**
 * studentNetwork.ts — Student Performance Prediction Bayesian Network.
 *
 * Network structure (Directed Acyclic Graph):
 *
 *   Attendance (A) ──┐
 *   StudyHours (S) ──┼──► Performance (P)
 *   PreviousGrade(G)─┘
 *
 * Joint distribution: P(A, S, G, P) = P(A) × P(S) × P(G) × P(P | A, S, G)
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * MODELLING ASSUMPTIONS
 * ─────────────────────────────────────────────────────────────────────────────
 * 1. Attendance, StudyHours, and PreviousGrade are assumed MUTUALLY MARGINALLY
 *    INDEPENDENT. No directed edge exists between them in this network.
 *    This is a deliberate academic simplification.
 *
 *    In reality these variables are likely correlated:
 *    - Students who attend regularly may also study more.
 *    - Previous grade may influence future study effort.
 *    Ignoring these correlations may bias the posterior for certain input
 *    combinations. A more realistic model would include edges A→S and G→S.
 *
 * 2. All probability values in this file are ILLUSTRATIVE, not empirically
 *    validated. They are directionally plausible but are NOT derived from
 *    any specific dataset or peer-reviewed study.
 *    See project references for real datasets (e.g. Cortez & Silva, 2008,
 *    UCI dataset DOI: 10.24432/C5TG7T) that could be used to learn these
 *    parameters from data.
 *
 * 3. All variables are binary (two states each). Real student data contains
 *    continuous or multi-level variables; this is a deliberate simplification
 *    to support exact inference by enumeration.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { BayesianNetwork } from './BayesianNetwork.ts';
import type { BayesianNode } from './types.ts';

// ── Node: Attendance ──────────────────────────────────────────────────────────

/**
 * Attendance (A) — root node, no parents.
 *
 * Prior (illustrative):
 *   P(A = High) = 0.60
 *   P(A = Low)  = 0.40
 */
const attendanceNode: BayesianNode = {
  id: 'Attendance',
  label: 'Class Attendance',
  states: ['High', 'Low'],
  parents: [],
  cpt: [
    {
      parentStates: {},
      probabilities: {
        High: 0.60, // Illustrative: 60% of students have high attendance
        Low:  0.40, // Illustrative: 40% of students have low attendance
      },
    },
  ],
};

// ── Node: StudyHours ──────────────────────────────────────────────────────────

/**
 * StudyHours (S) — root node, no parents.
 *
 * Prior (illustrative):
 *   P(S = High) = 0.55
 *   P(S = Low)  = 0.45
 */
const studyHoursNode: BayesianNode = {
  id: 'StudyHours',
  label: 'Weekly Study Hours',
  states: ['High', 'Low'],
  parents: [],
  cpt: [
    {
      parentStates: {},
      probabilities: {
        High: 0.55, // Illustrative
        Low:  0.45, // Illustrative
      },
    },
  ],
};

// ── Node: PreviousGrade ───────────────────────────────────────────────────────

/**
 * PreviousGrade (G) — root node, no parents.
 *
 * Prior (illustrative):
 *   P(G = Good) = 0.65
 *   P(G = Poor) = 0.35
 */
const previousGradeNode: BayesianNode = {
  id: 'PreviousGrade',
  label: 'Previous Academic Grade',
  states: ['Good', 'Poor'],
  parents: [],
  cpt: [
    {
      parentStates: {},
      probabilities: {
        Good: 0.65, // Illustrative
        Poor: 0.35, // Illustrative
      },
    },
  ],
};

// ── Node: Performance ─────────────────────────────────────────────────────────

/**
 * Performance (P) — child node with 3 parents: A, S, G.
 *
 * CPT: P(Performance | Attendance, StudyHours, PreviousGrade)
 *
 * All 8 parent combinations are defined. Each row sums to exactly 1.0.
 * Values are ILLUSTRATIVE — directionally plausible but not empirically sourced.
 *
 * Ordering of rows follows the pattern:
 *   Attendance:    High High High High | Low Low Low Low
 *   StudyHours:    High High Low  Low  | High High Low Low
 *   PreviousGrade: Good Poor Good Poor | Good Poor Good Poor
 */
const performanceNode: BayesianNode = {
  id: 'Performance',
  label: 'Academic Performance (Pass / Fail)',
  states: ['Pass', 'Fail'],
  parents: ['Attendance', 'StudyHours', 'PreviousGrade'],
  cpt: [
    // ── High Attendance ──────────────────────────────────────────────────────
    {
      parentStates: { Attendance: 'High', StudyHours: 'High', PreviousGrade: 'Good' },
      probabilities: { Pass: 0.90, Fail: 0.10 }, // Best-case scenario
    },
    {
      parentStates: { Attendance: 'High', StudyHours: 'High', PreviousGrade: 'Poor' },
      probabilities: { Pass: 0.65, Fail: 0.35 },
    },
    {
      parentStates: { Attendance: 'High', StudyHours: 'Low', PreviousGrade: 'Good' },
      probabilities: { Pass: 0.55, Fail: 0.45 },
    },
    {
      parentStates: { Attendance: 'High', StudyHours: 'Low', PreviousGrade: 'Poor' },
      probabilities: { Pass: 0.30, Fail: 0.70 },
    },
    // ── Low Attendance ───────────────────────────────────────────────────────
    {
      parentStates: { Attendance: 'Low', StudyHours: 'High', PreviousGrade: 'Good' },
      probabilities: { Pass: 0.45, Fail: 0.55 },
    },
    {
      parentStates: { Attendance: 'Low', StudyHours: 'High', PreviousGrade: 'Poor' },
      probabilities: { Pass: 0.25, Fail: 0.75 },
    },
    {
      parentStates: { Attendance: 'Low', StudyHours: 'Low', PreviousGrade: 'Good' },
      probabilities: { Pass: 0.20, Fail: 0.80 },
    },
    {
      parentStates: { Attendance: 'Low', StudyHours: 'Low', PreviousGrade: 'Poor' },
      probabilities: { Pass: 0.05, Fail: 0.95 }, // Worst-case scenario
    },
  ],
};

// ── Network export ────────────────────────────────────────────────────────────

/**
 * The Student Performance Bayesian Network.
 *
 * This network is validated at construction time:
 * - All CPT rows sum to 1.0 within floating-point tolerance.
 * - All probabilities are in [0, 1].
 * - Parent relationships form a valid DAG.
 */
export const studentNetwork = new BayesianNetwork([
  attendanceNode,
  studyHoursNode,
  previousGradeNode,
  performanceNode,
]);

// ── Convenience exports ───────────────────────────────────────────────────────

/** All variable IDs in the student network, for reference by UI and tests. */
export const STUDENT_VARIABLES = {
  ATTENDANCE:     'Attendance',
  STUDY_HOURS:    'StudyHours',
  PREVIOUS_GRADE: 'PreviousGrade',
  PERFORMANCE:    'Performance',
} as const;

/** All states, for reference by UI and tests. */
export const STUDENT_STATES = {
  ATTENDANCE:     { HIGH: 'High', LOW: 'Low' },
  STUDY_HOURS:    { HIGH: 'High', LOW: 'Low' },
  PREVIOUS_GRADE: { GOOD: 'Good', POOR: 'Poor' },
  PERFORMANCE:    { PASS: 'Pass', FAIL: 'Fail' },
} as const;
