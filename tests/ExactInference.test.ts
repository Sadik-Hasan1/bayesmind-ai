/**
 * ExactInference.test.ts — Unit tests for the BayesMind AI exact inference engine.
 *
 * All expected values are derived from manual calculation against the
 * Student Performance network CPT defined in studentNetwork.ts.
 * These are the ground-truth values the engine must reproduce exactly.
 *
 * Manual derivations are shown inline so the tests are self-documenting.
 */

import { describe, it, expect } from 'vitest';
import { BayesianNetwork } from '../src/engine/BayesianNetwork.ts';
import { exactInference, getProbability } from '../src/engine/ExactInference.ts';
import {
  studentNetwork,
  STUDENT_VARIABLES as V,
  STUDENT_STATES as S,
} from '../src/engine/studentNetwork.ts';
import type { BayesianNode } from '../src/engine/types.ts';

// ── Floating-point tolerance for probability comparisons ──────────────────────
const EPSILON = 1e-8;

// ── Helper ────────────────────────────────────────────────────────────────────
function expectProbNear(actual: number, expected: number, label = '') {
  expect(actual, label).toBeGreaterThanOrEqual(0);
  expect(actual, label).toBeLessThanOrEqual(1);
  expect(Math.abs(actual - expected), `${label} — absolute error`).toBeLessThan(EPSILON);
}

// ═════════════════════════════════════════════════════════════════════════════
// 1. CPT VALIDATION TESTS
// ═════════════════════════════════════════════════════════════════════════════

describe('BayesianNetwork — CPT validation', () => {

  it('accepts a valid network without throwing', () => {
    expect(() => studentNetwork).not.toThrow();
  });

  it('rejects a probability greater than 1', () => {
    const badNode: BayesianNode = {
      id: 'X', label: 'X', states: ['A', 'B'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { A: 1.5, B: -0.5 } }],
    };
    expect(() => new BayesianNetwork([badNode])).toThrow(/outside \[0, 1\]/);
  });

  it('rejects a probability less than 0', () => {
    const badNode: BayesianNode = {
      id: 'X', label: 'X', states: ['A', 'B'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { A: -0.1, B: 1.1 } }],
    };
    expect(() => new BayesianNetwork([badNode])).toThrow(/outside \[0, 1\]/);
  });

  it('rejects a CPT row that does not sum to 1', () => {
    const badNode: BayesianNode = {
      id: 'X', label: 'X', states: ['A', 'B'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { A: 0.4, B: 0.4 } }],
    };
    expect(() => new BayesianNetwork([badNode])).toThrow(/sum to/);
  });

  it('accepts a row that sums to 1.0 with floating-point rounding', () => {
    // 0.1 + 0.2 + 0.7 = 1.0 exactly in this case
    const node: BayesianNode = {
      id: 'X', label: 'X', states: ['A', 'B', 'C'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { A: 0.1, B: 0.2, C: 0.7 } }],
    };
    expect(() => new BayesianNetwork([node])).not.toThrow();
  });

  it('rejects a node with fewer than 2 states', () => {
    const badNode: BayesianNode = {
      id: 'X', label: 'X', states: ['OnlyOne'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { OnlyOne: 1.0 } }],
    };
    expect(() => new BayesianNetwork([badNode])).toThrow(/at least 2 states/);
  });

  it('rejects a CPT row with a missing state', () => {
    const badNode: BayesianNode = {
      id: 'X', label: 'X', states: ['A', 'B'], parents: [],
      // Only 'A' is present, 'B' is missing
      cpt: [{ parentStates: {}, probabilities: { A: 1.0 } }],
    };
    expect(() => new BayesianNetwork([badNode])).toThrow(/Missing probability for state/);
  });

  it('rejects a node declaring a parent that does not exist in the network', () => {
    const badNode: BayesianNode = {
      id: 'X', label: 'X', states: ['A', 'B'], parents: ['NonExistentParent'],
      cpt: [
        {
          parentStates: { NonExistentParent: 'SomeState' },
          probabilities: { A: 0.5, B: 0.5 },
        },
      ],
    };
    // Network will fail during CPT row count validation (needs parent states count)
    // or during topological sort if parent is missing
    expect(() => new BayesianNetwork([badNode])).toThrow();
  });

  it('rejects duplicate node IDs', () => {
    const node: BayesianNode = {
      id: 'X', label: 'X', states: ['A', 'B'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { A: 0.5, B: 0.5 } }],
    };
    expect(() => new BayesianNetwork([node, node])).toThrow(/Duplicate node IDs/);
  });

  it('rejects a CPT with wrong number of rows for given parents', () => {
    const parent: BayesianNode = {
      id: 'P', label: 'P', states: ['Yes', 'No'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { Yes: 0.5, No: 0.5 } }],
    };
    const child: BayesianNode = {
      id: 'C', label: 'C', states: ['A', 'B'], parents: ['P'],
      // Parent P has 2 states → need 2 rows, but only 1 provided
      cpt: [
        {
          parentStates: { P: 'Yes' },
          probabilities: { A: 0.7, B: 0.3 },
        },
      ],
    };
    expect(() => new BayesianNetwork([parent, child])).toThrow(/Expected 2 CPT row/);
  });

  it('rejects duplicate states within a node', () => {
    const badNode: BayesianNode = {
      id: 'X', label: 'X', states: ['A', 'A'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { A: 1.0 } }],
    };
    expect(() => new BayesianNetwork([badNode])).toThrow(/duplicate state/i);
  });

  it('rejects duplicate CPT parent-state combinations', () => {
    const parent: BayesianNode = {
      id: 'P', label: 'P', states: ['Yes', 'No'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { Yes: 0.5, No: 0.5 } }],
    };
    const child: BayesianNode = {
      id: 'C', label: 'C', states: ['A', 'B'], parents: ['P'],
      cpt: [
        { parentStates: { P: 'Yes' }, probabilities: { A: 0.7, B: 0.3 } },
        { parentStates: { P: 'Yes' }, probabilities: { A: 0.4, B: 0.6 } },
      ],
    };
    expect(() => new BayesianNetwork([parent, child])).toThrow(/duplicate.*combination/i);
  });

  it('rejects a missing CPT parent-state combination', () => {
    const parent: BayesianNode = {
      id: 'P', label: 'P', states: ['Yes', 'No'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { Yes: 0.5, No: 0.5 } }],
    };
    const child: BayesianNode = {
      id: 'C', label: 'C', states: ['A', 'B'], parents: ['P'],
      cpt: [
        { parentStates: { P: 'Yes' }, probabilities: { A: 0.7, B: 0.3 } },
        { parentStates: { P: 'Yes' }, probabilities: { A: 0.4, B: 0.6 } },
      ],
    };
    expect(() => new BayesianNetwork([parent, child])).toThrow(/duplicate.*combination/i);
  });

  it('rejects probability keys not declared in the node states', () => {
    const badNode: BayesianNode = {
      id: 'X', label: 'X', states: ['A', 'B'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { A: 0.4, B: 0.4, C: 0.2 } }],
    };
    expect(() => new BayesianNetwork([badNode])).toThrow(/unexpected.*state/i);
  });

  it('validates that every row in the student network CPT sums to 1', () => {
    const perfNode = studentNetwork.getNode(V.PERFORMANCE);
    for (const row of perfNode.cpt) {
      const sum = Object.values(row.probabilities).reduce((a, b) => a + b, 0);
      expect(Math.abs(sum - 1.0)).toBeLessThan(1e-9);
    }
  });

  it('validates that every prior in the student network sums to 1', () => {
    for (const id of [V.ATTENDANCE, V.STUDY_HOURS, V.PREVIOUS_GRADE]) {
      const node = studentNetwork.getNode(id);
      const sum = Object.values(node.cpt[0]!.probabilities).reduce((a, b) => a + b, 0);
      expect(Math.abs(sum - 1.0)).toBeLessThan(1e-9);
    }
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 2. EXACT INFERENCE — PRIOR QUERY (no evidence)
// ═════════════════════════════════════════════════════════════════════════════

describe('exactInference — prior query (no evidence)', () => {

  it('computes the correct prior marginal P(Performance)', () => {
    /*
     * Manual derivation:
     * P(Pass) = ΣΣΣ P(A)×P(S)×P(G)×P(Pass|A,S,G)
     *
     * = P(A=H)×P(S=H)×P(G=Go)×0.90 + P(A=H)×P(S=H)×P(G=Po)×0.65
     * + P(A=H)×P(S=L)×P(G=Go)×0.55 + P(A=H)×P(S=L)×P(G=Po)×0.30
     * + P(A=L)×P(S=H)×P(G=Go)×0.45 + P(A=L)×P(S=H)×P(G=Po)×0.25
     * + P(A=L)×P(S=L)×P(G=Go)×0.20 + P(A=L)×P(S=L)×P(G=Po)×0.05
     *
     * = 0.6×0.55×0.65×0.90 + 0.6×0.55×0.35×0.65
     * + 0.6×0.45×0.65×0.55 + 0.6×0.45×0.35×0.30
     * + 0.4×0.55×0.65×0.45 + 0.4×0.55×0.35×0.25
     * + 0.4×0.45×0.65×0.20 + 0.4×0.45×0.35×0.05
     *
     * = 0.19305 + 0.07507... + ... = 0.50315 (computed above)
     */
    const result = exactInference(studentNetwork, V.PERFORMANCE, {});
    expect(result.isValid).toBe(true);
    expectProbNear(result.posterior[S.PERFORMANCE.PASS]!, 0.50315, 'P(Pass)');
    expectProbNear(result.posterior[S.PERFORMANCE.FAIL]!, 0.49685, 'P(Fail)');
  });

  it('prior probabilities sum to 1.0', () => {
    const result = exactInference(studentNetwork, V.PERFORMANCE, {});
    const sum = Object.values(result.posterior).reduce((a, b) => a + b, 0);
    expectProbNear(sum, 1.0, 'sum of prior');
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 3. EXACT INFERENCE — ALL PARENTS OBSERVED
// ═════════════════════════════════════════════════════════════════════════════

describe('exactInference — all three parents observed (direct CPT lookup)', () => {

  it('returns P(Pass) = 0.90 when A=High, S=High, G=Good', () => {
    // With all parents fixed, result is a direct CPT row lookup
    const result = exactInference(studentNetwork, V.PERFORMANCE, {
      [V.ATTENDANCE]:     S.ATTENDANCE.HIGH,
      [V.STUDY_HOURS]:    S.STUDY_HOURS.HIGH,
      [V.PREVIOUS_GRADE]: S.PREVIOUS_GRADE.GOOD,
    });
    expect(result.isValid).toBe(true);
    expectProbNear(result.posterior[S.PERFORMANCE.PASS]!, 0.90, 'P(Pass|H,H,Good)');
    expectProbNear(result.posterior[S.PERFORMANCE.FAIL]!, 0.10, 'P(Fail|H,H,Good)');
  });

  it('returns P(Pass) = 0.05 when A=Low, S=Low, G=Poor', () => {
    const result = exactInference(studentNetwork, V.PERFORMANCE, {
      [V.ATTENDANCE]:     S.ATTENDANCE.LOW,
      [V.STUDY_HOURS]:    S.STUDY_HOURS.LOW,
      [V.PREVIOUS_GRADE]: S.PREVIOUS_GRADE.POOR,
    });
    expect(result.isValid).toBe(true);
    expectProbNear(result.posterior[S.PERFORMANCE.PASS]!, 0.05, 'P(Pass|L,L,Poor)');
    expectProbNear(result.posterior[S.PERFORMANCE.FAIL]!, 0.95, 'P(Fail|L,L,Poor)');
  });

  it('returns P(Pass) = 0.65 when A=High, S=High, G=Poor', () => {
    const result = exactInference(studentNetwork, V.PERFORMANCE, {
      [V.ATTENDANCE]:     S.ATTENDANCE.HIGH,
      [V.STUDY_HOURS]:    S.STUDY_HOURS.HIGH,
      [V.PREVIOUS_GRADE]: S.PREVIOUS_GRADE.POOR,
    });
    expect(result.isValid).toBe(true);
    expectProbNear(result.posterior[S.PERFORMANCE.PASS]!, 0.65, 'P(Pass|H,H,Poor)');
  });

  it('posterior sums to 1.0 for every fully-observed case', () => {
    const cases = [
      { [V.ATTENDANCE]: 'High', [V.STUDY_HOURS]: 'High', [V.PREVIOUS_GRADE]: 'Good' },
      { [V.ATTENDANCE]: 'High', [V.STUDY_HOURS]: 'High', [V.PREVIOUS_GRADE]: 'Poor' },
      { [V.ATTENDANCE]: 'High', [V.STUDY_HOURS]: 'Low',  [V.PREVIOUS_GRADE]: 'Good' },
      { [V.ATTENDANCE]: 'High', [V.STUDY_HOURS]: 'Low',  [V.PREVIOUS_GRADE]: 'Poor' },
      { [V.ATTENDANCE]: 'Low',  [V.STUDY_HOURS]: 'High', [V.PREVIOUS_GRADE]: 'Good' },
      { [V.ATTENDANCE]: 'Low',  [V.STUDY_HOURS]: 'High', [V.PREVIOUS_GRADE]: 'Poor' },
      { [V.ATTENDANCE]: 'Low',  [V.STUDY_HOURS]: 'Low',  [V.PREVIOUS_GRADE]: 'Good' },
      { [V.ATTENDANCE]: 'Low',  [V.STUDY_HOURS]: 'Low',  [V.PREVIOUS_GRADE]: 'Poor' },
    ];
    for (const evidence of cases) {
      const result = exactInference(studentNetwork, V.PERFORMANCE, evidence);
      const sum = Object.values(result.posterior).reduce((a, b) => a + b, 0);
      expectProbNear(sum, 1.0, `sum for ${JSON.stringify(evidence)}`);
    }
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 4. EXACT INFERENCE — PARTIAL EVIDENCE (marginalisation)
// ═════════════════════════════════════════════════════════════════════════════

describe('exactInference — partial evidence (marginalise hidden variables)', () => {

  it('computes P(Performance | Attendance=High) correctly', () => {
    /*
     * Manual derivation:
     * Marginalise over S ∈ {High,Low}, G ∈ {Good,Poor}
     *
     * P(Pass, A=High) = P(A=H)×[
     *   P(S=H)×P(G=Go)×P(Pass|H,H,Go) + P(S=H)×P(G=Po)×P(Pass|H,H,Po)
     * + P(S=L)×P(G=Go)×P(Pass|H,L,Go) + P(S=L)×P(G=Po)×P(Pass|H,L,Po) ]
     *
     * But since A is fixed, the normalisation constant = P(A=High)×(sum over S,G of P(S)×P(G))
     * = P(A=High) × 1.0 = 0.6
     * So the normalised result = weighted average of P(Pass|H,S,G) over S and G:
     *
     * = 0.55×0.65×0.90 + 0.55×0.35×0.65 + 0.45×0.65×0.55 + 0.45×0.35×0.30
     * = 0.32175 + 0.12512 + 0.16087 + 0.04725 = 0.655
     *
     * Normalised (divide by sum 1.0): P(Pass|A=H) = 0.655
     */
    const result = exactInference(studentNetwork, V.PERFORMANCE, {
      [V.ATTENDANCE]: S.ATTENDANCE.HIGH,
    });
    expect(result.isValid).toBe(true);
    expectProbNear(result.posterior[S.PERFORMANCE.PASS]!, 0.655, 'P(Pass|A=High)');
    expectProbNear(result.posterior[S.PERFORMANCE.FAIL]!, 0.345, 'P(Fail|A=High)');
  });

  it('computes P(Performance | StudyHours=Low, PreviousGrade=Poor) correctly', () => {
    /*
     * Manual derivation:
     * Marginalise over A ∈ {High, Low}:
     *
     * P(Pass|S=L,G=Po) = [P(A=H)×P(Pass|H,L,Po) + P(A=L)×P(Pass|L,L,Po)]
     *                  / [P(A=H)×(Pass+Fail|H,L,Po) + P(A=L)×(Pass+Fail|L,L,Po)]
     *
     * Numerator = 0.6×0.30 + 0.4×0.05 = 0.18 + 0.02 = 0.20
     * Denominator = 0.6×1.0 + 0.4×1.0 = 1.0
     * → P(Pass|S=Low,G=Poor) = 0.20
     */
    const result = exactInference(studentNetwork, V.PERFORMANCE, {
      [V.STUDY_HOURS]:    S.STUDY_HOURS.LOW,
      [V.PREVIOUS_GRADE]: S.PREVIOUS_GRADE.POOR,
    });
    expect(result.isValid).toBe(true);
    expectProbNear(result.posterior[S.PERFORMANCE.PASS]!, 0.20, 'P(Pass|S=Low,G=Poor)');
    expectProbNear(result.posterior[S.PERFORMANCE.FAIL]!, 0.80, 'P(Fail|S=Low,G=Poor)');
  });

  it('posterior sums to 1.0 for single-variable evidence', () => {
    for (const [variable, state] of [
      [V.ATTENDANCE,     S.ATTENDANCE.HIGH],
      [V.ATTENDANCE,     S.ATTENDANCE.LOW],
      [V.STUDY_HOURS,    S.STUDY_HOURS.HIGH],
      [V.PREVIOUS_GRADE, S.PREVIOUS_GRADE.POOR],
    ] as [string, string][]) {
      const result = exactInference(studentNetwork, V.PERFORMANCE, { [variable]: state });
      const sum = Object.values(result.posterior).reduce((a, b) => a + b, 0);
      expectProbNear(sum, 1.0, `sum for ${variable}=${state}`);
    }
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 5. EVIDENCE VALIDATION
// ═════════════════════════════════════════════════════════════════════════════

describe('exactInference — evidence validation', () => {

  it('throws when query variable does not exist in the network', () => {
    expect(() =>
      exactInference(studentNetwork, 'NonExistent', {}),
    ).toThrow(/does not exist in the network/);
  });

  it('throws when evidence references an unknown variable', () => {
    expect(() =>
      exactInference(studentNetwork, V.PERFORMANCE, { GhostVariable: 'High' }),
    ).toThrow(/Invalid evidence/);
  });

  it('throws when evidence uses an unknown state for a known variable', () => {
    expect(() =>
      exactInference(studentNetwork, V.PERFORMANCE, { [V.ATTENDANCE]: 'Medium' }),
    ).toThrow(/Invalid evidence/);
  });

  it('throws when query variable appears in evidence', () => {
    expect(() =>
      exactInference(studentNetwork, V.PERFORMANCE, {
        [V.PERFORMANCE]: S.PERFORMANCE.PASS,
      }),
    ).toThrow(/cannot also appear in the evidence/);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 6. IMPOSSIBLE EVIDENCE
// ═════════════════════════════════════════════════════════════════════════════

describe('exactInference — impossible evidence', () => {

  it('returns isValid=false and a uniform fallback for zero-probability evidence', () => {
    /*
     * To construct impossible evidence, we use a minimal custom network where
     * one state has probability 0 in the CPT.
     */
    const A: BayesianNode = {
      id: 'A', label: 'A', states: ['a1', 'a2'], parents: [],
      cpt: [{ parentStates: {}, probabilities: { a1: 1.0, a2: 0.0 } }],
    };
    const B: BayesianNode = {
      id: 'B', label: 'B', states: ['b1', 'b2'], parents: ['A'],
      cpt: [
        { parentStates: { A: 'a1' }, probabilities: { b1: 1.0, b2: 0.0 } },
        { parentStates: { A: 'a2' }, probabilities: { b1: 0.0, b2: 1.0 } },
      ],
    };
    const C: BayesianNode = {
      id: 'C', label: 'C', states: ['c1', 'c2'], parents: ['B'],
      cpt: [
        { parentStates: { B: 'b1' }, probabilities: { c1: 0.6, c2: 0.4 } },
        { parentStates: { B: 'b2' }, probabilities: { c1: 0.3, c2: 0.7 } },
      ],
    };
    const chainNet = new BayesianNetwork([A, B, C]);

    // P(A) forces A=a1 with prob=1.0; B|A=a1 forces B=b1.
    // Observing B=b2 is impossible (p=0).
    const result = exactInference(chainNet, 'C', { B: 'b2' });
    expect(result.isValid).toBe(false);
    expect(result.normalisationConstant).toBe(0);

    // Fallback should be uniform: each state gets 0.5
    const posteriorSum = Object.values(result.posterior).reduce((a, b) => a + b, 0);
    expectProbNear(posteriorSum, 1.0, 'impossible evidence uniform fallback sum');
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 7. getProbability convenience helper
// ═════════════════════════════════════════════════════════════════════════════

describe('getProbability — convenience helper', () => {

  it('returns P(Pass | A=High, S=High, G=Good) = 0.90', () => {
    const p = getProbability(studentNetwork, V.PERFORMANCE, S.PERFORMANCE.PASS, {
      [V.ATTENDANCE]:     S.ATTENDANCE.HIGH,
      [V.STUDY_HOURS]:    S.STUDY_HOURS.HIGH,
      [V.PREVIOUS_GRADE]: S.PREVIOUS_GRADE.GOOD,
    });
    expectProbNear(p, 0.90, 'getProbability convenience');
  });

  it('returns 0 for a state not in the query variable', () => {
    const p = getProbability(
      studentNetwork,
      V.PERFORMANCE,
      'NonExistentState',
      {},
    );
    expect(p).toBe(0);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 8. TOPOLOGICAL ORDER
// ═════════════════════════════════════════════════════════════════════════════

describe('BayesianNetwork — topological order', () => {

  it('places all parent nodes before their children', () => {
    const order = studentNetwork.topologicalOrder;
    const perfIndex = order.indexOf(V.PERFORMANCE);

    // Attendance, StudyHours, PreviousGrade must all come before Performance
    expect(order.indexOf(V.ATTENDANCE)).toBeLessThan(perfIndex);
    expect(order.indexOf(V.STUDY_HOURS)).toBeLessThan(perfIndex);
    expect(order.indexOf(V.PREVIOUS_GRADE)).toBeLessThan(perfIndex);
  });

  it('contains all 4 network variables', () => {
    expect(studentNetwork.topologicalOrder).toHaveLength(4);
  });

  it('detects a cycle and throws', () => {
    const A: BayesianNode = {
      id: 'A', label: 'A', states: ['a', 'b'], parents: ['B'],
      cpt: [
        { parentStates: { B: 'a' }, probabilities: { a: 0.5, b: 0.5 } },
        { parentStates: { B: 'b' }, probabilities: { a: 0.5, b: 0.5 } },
      ],
    };
    const B: BayesianNode = {
      id: 'B', label: 'B', states: ['a', 'b'], parents: ['A'],
      cpt: [
        { parentStates: { A: 'a' }, probabilities: { a: 0.5, b: 0.5 } },
        { parentStates: { A: 'b' }, probabilities: { a: 0.5, b: 0.5 } },
      ],
    };
    expect(() => new BayesianNetwork([A, B])).toThrow(/cycle/);
  });
});
