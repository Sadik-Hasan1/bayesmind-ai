/**
 * ApproximateInference.test.ts — Unit tests for Likelihood Weighting
 * and the exact-vs-approximate comparison module.
 *
 * Because approximate inference is stochastic, we:
 *  - Use a fixed seed for reproducibility.
 *  - Use loose tolerances (not the same tight EPSILON as exact tests).
 *  - Test structural properties (sums to 1, all in [0,1]) rather than
 *    exact numeric equality where the stochastic nature makes that unreliable.
 *  - Verify that large N produces small error on average (via multiple seeds).
 */

import { describe, it, expect } from 'vitest';
import { approximateInference } from '../src/engine/ApproximateInference.ts';
import { compareInference, compareAcrossSampleSizes } from '../src/engine/comparison.ts';
import {
  studentNetwork,
  STUDENT_VARIABLES as V,
  STUDENT_STATES as S,
} from '../src/engine/studentNetwork.ts';
import { VALID_SAMPLE_SIZES } from '../src/engine/types.ts';
import type { SampleSize } from '../src/engine/types.ts';

// ── Tolerances ────────────────────────────────────────────────────────────────
// Approximate inference tolerance is loose — results are stochastic.
// At N=10,000 we expect error < 5% most of the time.
const APPROX_TOLERANCE = 0.05;
// At N=50,000 expect tighter convergence
const TIGHT_TOLERANCE  = 0.03;

// ═════════════════════════════════════════════════════════════════════════════
// 1. INPUT VALIDATION
// ═════════════════════════════════════════════════════════════════════════════

describe('approximateInference — input validation', () => {

  it('throws when query variable does not exist', () => {
    expect(() =>
      approximateInference(studentNetwork, 'Ghost', {}, 1000),
    ).toThrow(/does not exist in the network/);
  });

  it('throws when evidence references unknown variable', () => {
    expect(() =>
      approximateInference(studentNetwork, V.PERFORMANCE, { Unknown: 'High' }, 1000),
    ).toThrow(/Invalid evidence/);
  });

  it('throws when evidence uses unknown state', () => {
    expect(() =>
      approximateInference(
        studentNetwork,
        V.PERFORMANCE,
        { [V.ATTENDANCE]: 'Medium' },
        1000,
      ),
    ).toThrow(/Invalid evidence/);
  });

  it('throws when query variable appears in evidence', () => {
    expect(() =>
      approximateInference(
        studentNetwork,
        V.PERFORMANCE,
        { [V.PERFORMANCE]: 'Pass' },
        1000,
      ),
    ).toThrow(/cannot also appear in the evidence/);
  });

  it('throws when sampleCount is not a valid option', () => {
    expect(() =>
      // @ts-expect-error — deliberately invalid sample count
      approximateInference(studentNetwork, V.PERFORMANCE, {}, 999),
    ).toThrow(/sampleCount must be one of/);
  });

  it('VALID_SAMPLE_SIZES contains the four required values', () => {
    expect(VALID_SAMPLE_SIZES).toEqual([1000, 5000, 10000, 50000]);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 2. STRUCTURAL PROPERTIES
// ═════════════════════════════════════════════════════════════════════════════

describe('approximateInference — structural properties', () => {

  it('returns a valid result with correct metadata', () => {
    const result = approximateInference(studentNetwork, V.PERFORMANCE, {}, 1000, 42);
    expect(result.isValid).toBe(true);
    expect(result.sampleCount).toBe(1000);
    expect(result.seed).toBe(42);
    expect(result.queryVariable).toBe(V.PERFORMANCE);
    expect(result.totalWeight).toBeGreaterThan(0);
  });

  it('posterior contains all query variable states', () => {
    const result = approximateInference(studentNetwork, V.PERFORMANCE, {}, 1000, 42);
    expect(S.PERFORMANCE.PASS in result.posterior).toBe(true);
    expect(S.PERFORMANCE.FAIL in result.posterior).toBe(true);
  });

  it('all posterior probabilities are in [0, 1]', () => {
    const result = approximateInference(studentNetwork, V.PERFORMANCE, {}, 5000, 7);
    for (const prob of Object.values(result.posterior)) {
      expect(prob).toBeGreaterThanOrEqual(0);
      expect(prob).toBeLessThanOrEqual(1);
    }
  });

  it('posterior sums to 1.0 for prior query', () => {
    const result = approximateInference(studentNetwork, V.PERFORMANCE, {}, 10000, 42);
    const sum = Object.values(result.posterior).reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - 1.0)).toBeLessThan(0.01); // allow small rounding
  });

  it('posterior sums to 1.0 for partial evidence query', () => {
    const result = approximateInference(
      studentNetwork,
      V.PERFORMANCE,
      { [V.ATTENDANCE]: S.ATTENDANCE.HIGH },
      10000,
      42,
    );
    const sum = Object.values(result.posterior).reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - 1.0)).toBeLessThan(0.01);
  });

  it('posterior sums to 1.0 for all-parents-observed query', () => {
    const result = approximateInference(
      studentNetwork,
      V.PERFORMANCE,
      {
        [V.ATTENDANCE]:     S.ATTENDANCE.HIGH,
        [V.STUDY_HOURS]:    S.STUDY_HOURS.HIGH,
        [V.PREVIOUS_GRADE]: S.PREVIOUS_GRADE.GOOD,
      },
      10000,
      42,
    );
    const sum = Object.values(result.posterior).reduce((a, b) => a + b, 0);
    expect(Math.abs(sum - 1.0)).toBeLessThan(0.01);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 3. REPRODUCIBILITY — same seed → same result
// ═════════════════════════════════════════════════════════════════════════════

describe('approximateInference — reproducibility', () => {

  it('produces identical results for the same seed', () => {
    const r1 = approximateInference(studentNetwork, V.PERFORMANCE, {}, 5000, 123);
    const r2 = approximateInference(studentNetwork, V.PERFORMANCE, {}, 5000, 123);
    expect(r1.posterior[S.PERFORMANCE.PASS]).toBe(r2.posterior[S.PERFORMANCE.PASS]);
    expect(r1.posterior[S.PERFORMANCE.FAIL]).toBe(r2.posterior[S.PERFORMANCE.FAIL]);
    expect(r1.totalWeight).toBe(r2.totalWeight);
  });

  it('produces different results for different seeds (almost always)', () => {
    const r1 = approximateInference(studentNetwork, V.PERFORMANCE, {}, 5000, 1);
    const r2 = approximateInference(studentNetwork, V.PERFORMANCE, {}, 5000, 999);
    // Different seeds should give different estimates (with overwhelming probability)
    expect(r1.posterior[S.PERFORMANCE.PASS]).not.toBe(r2.posterior[S.PERFORMANCE.PASS]);
  });

  it('all four valid sample sizes run without error', () => {
    for (const n of VALID_SAMPLE_SIZES) {
      expect(() =>
        approximateInference(studentNetwork, V.PERFORMANCE, {}, n as SampleSize, 42),
      ).not.toThrow();
    }
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 4. ACCURACY — approximate results should be near exact for large N
// ═════════════════════════════════════════════════════════════════════════════

describe('approximateInference — accuracy relative to exact', () => {

  it('best-case scenario (A=High, S=High, G=Good): P(Pass) ≈ 0.90 within tolerance', () => {
    // Exact answer is 0.90 (direct CPT lookup)
    const result = approximateInference(
      studentNetwork,
      V.PERFORMANCE,
      {
        [V.ATTENDANCE]:     S.ATTENDANCE.HIGH,
        [V.STUDY_HOURS]:    S.STUDY_HOURS.HIGH,
        [V.PREVIOUS_GRADE]: S.PREVIOUS_GRADE.GOOD,
      },
      50000,
      42,
    );
    const pPass = result.posterior[S.PERFORMANCE.PASS]!;
    expect(Math.abs(pPass - 0.90)).toBeLessThan(TIGHT_TOLERANCE);
  });

  it('worst-case scenario (A=Low, S=Low, G=Poor): P(Pass) ≈ 0.05 within tolerance', () => {
    const result = approximateInference(
      studentNetwork,
      V.PERFORMANCE,
      {
        [V.ATTENDANCE]:     S.ATTENDANCE.LOW,
        [V.STUDY_HOURS]:    S.STUDY_HOURS.LOW,
        [V.PREVIOUS_GRADE]: S.PREVIOUS_GRADE.POOR,
      },
      50000,
      42,
    );
    const pPass = result.posterior[S.PERFORMANCE.PASS]!;
    expect(Math.abs(pPass - 0.05)).toBeLessThan(TIGHT_TOLERANCE);
  });

  it('prior query: P(Pass) ≈ 0.50315 within loose tolerance', () => {
    const result = approximateInference(studentNetwork, V.PERFORMANCE, {}, 50000, 42);
    const pPass = result.posterior[S.PERFORMANCE.PASS]!;
    expect(Math.abs(pPass - 0.50315)).toBeLessThan(APPROX_TOLERANCE);
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 5. COMPARISON MODULE
// ═════════════════════════════════════════════════════════════════════════════

describe('compareInference — exact vs. approximate comparison', () => {

  it('returns a valid comparison object with correct structure', () => {
    const cmp = compareInference(studentNetwork, V.PERFORMANCE, {}, 10000, 42);
    expect(cmp.queryVariable).toBe(V.PERFORMANCE);
    expect(cmp.sampleCount).toBe(10000);
    expect(cmp.seed).toBe(42);
    expect(cmp.stateComparisons).toHaveLength(2); // Pass and Fail
    expect(typeof cmp.maxAbsoluteError).toBe('number');
    expect(cmp.maxAbsoluteError).toBeGreaterThanOrEqual(0);
  });

  it('absolute error ε = |exact − approx| is computed correctly', () => {
    const cmp = compareInference(studentNetwork, V.PERFORMANCE, {}, 10000, 42);
    for (const sc of cmp.stateComparisons) {
      const expectedErr = Math.abs(sc.exactProbability - sc.approximateProbability);
      expect(Math.abs(sc.absoluteError - expectedErr)).toBeLessThan(1e-12);
    }
  });

  it('exact probabilities sum to 1.0 within floating-point tolerance', () => {
    const cmp = compareInference(studentNetwork, V.PERFORMANCE, {}, 10000, 42);
    expect(Math.abs(cmp.exactSum - 1.0)).toBeLessThan(1e-8);
  });

  it('approximate probabilities sum to approximately 1.0', () => {
    const cmp = compareInference(studentNetwork, V.PERFORMANCE, {}, 10000, 42);
    expect(Math.abs(cmp.approximateSum - 1.0)).toBeLessThan(0.01);
  });

  it('maxAbsoluteError is the maximum of all per-state errors', () => {
    const cmp = compareInference(studentNetwork, V.PERFORMANCE, {}, 10000, 42);
    const manualMax = Math.max(...cmp.stateComparisons.map(c => c.absoluteError));
    expect(Math.abs(cmp.maxAbsoluteError - manualMax)).toBeLessThan(1e-12);
  });

  it('error is generally smaller at N=50000 than N=1000 (averaged over 3 seeds)', () => {
    // We average over 3 seeds to reduce sensitivity to any one random run.
    // This tests the general trend, not a strict per-run guarantee.
    const seeds = [1, 2, 3];
    const evidence = { [V.ATTENDANCE]: S.ATTENDANCE.HIGH };

    const avgError = (n: SampleSize) =>
      seeds.reduce((sum, seed) => {
        const c = compareInference(studentNetwork, V.PERFORMANCE, evidence, n, seed);
        return sum + c.maxAbsoluteError;
      }, 0) / seeds.length;

    expect(avgError(50000)).toBeLessThan(avgError(1000));
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// 6. compareAcrossSampleSizes
// ═════════════════════════════════════════════════════════════════════════════

describe('compareAcrossSampleSizes', () => {

  it('returns one result per sample size, sorted ascending', () => {
    const sizes: SampleSize[] = [10000, 1000, 5000]; // deliberately out of order
    const results = compareAcrossSampleSizes(
      studentNetwork,
      V.PERFORMANCE,
      {},
      sizes,
      42,
    );
    expect(results).toHaveLength(3);
    expect(results[0]!.sampleCount).toBe(1000);
    expect(results[1]!.sampleCount).toBe(5000);
    expect(results[2]!.sampleCount).toBe(10000);
  });

  it('all comparisons have non-negative absolute errors', () => {
    const results = compareAcrossSampleSizes(
      studentNetwork,
      V.PERFORMANCE,
      { [V.STUDY_HOURS]: S.STUDY_HOURS.HIGH },
      [1000, 5000, 10000, 50000],
      99,
    );
    for (const cmp of results) {
      for (const sc of cmp.stateComparisons) {
        expect(sc.absoluteError).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
