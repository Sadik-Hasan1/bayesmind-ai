/**
 * useInference.ts — React hook that bridges the Bayesian inference engine to the UI.
 *
 * Connects UI controls to:
 *  - exactInference (Enumeration)
 *  - approximateInference (Likelihood Weighting)
 *  - compareInference & compareAcrossSampleSizes
 *
 * Updates automatically when inputs, sample size, or seed change,
 * and supports explicit execution via runInference() with loading & error states.
 */

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  exactInference,
  approximateInference,
  compareInference,
  compareAcrossSampleSizes,
  getProbability,
  studentNetwork,
  STUDENT_VARIABLES,
  VALID_SAMPLE_SIZES,
} from '../engine/index.ts';
import type {
  Evidence,
  ExactInferenceResult,
  ApproximateInferenceResult,
  InferenceComparison,
  SampleSize,
} from '../engine/index.ts';

// ── Types ─────────────────────────────────────────────────────────────────────

export type AttendanceInput = 'High' | 'Low' | 'Unobserved';
export type StudyHoursInput = 'High' | 'Low' | 'Unobserved';
export type PreviousGradeInput = 'Good' | 'Poor' | 'Unobserved';

export interface StudentInputs {
  attendance: AttendanceInput;
  studyHours: StudyHoursInput;
  previousGrade: PreviousGradeInput;
}

export interface SensitivityFactor {
  variableId: string;
  label: string;
  lowLabel: string;
  highLabel: string;
  lowPassProb: number;
  highPassProb: number;
  swing: number;
}

export interface InferenceState {
  exact: ExactInferenceResult | null;
  approximate: ApproximateInferenceResult | null;
  comparison: InferenceComparison | null;
  convergenceSeries: InferenceComparison[];
  error: string | null;
  isLoading: boolean;
  hasRun: boolean;
}

// ── Default inputs ─────────────────────────────────────────────────────────────

export const DEFAULT_INPUTS: StudentInputs = {
  attendance:    'High',
  studyHours:    'High',
  previousGrade: 'Good',
};

// ── Helper: build Evidence object ─────────────────────────────────────────────

function buildEvidenceFromInputs(s: StudentInputs): Evidence {
  const evidence: Evidence = {};
  if (s.attendance !== 'Unobserved') {
    evidence[STUDENT_VARIABLES.ATTENDANCE] = s.attendance;
  }
  if (s.studyHours !== 'Unobserved') {
    evidence[STUDENT_VARIABLES.STUDY_HOURS] = s.studyHours;
  }
  if (s.previousGrade !== 'Unobserved') {
    evidence[STUDENT_VARIABLES.PREVIOUS_GRADE] = s.previousGrade;
  }
  return evidence;
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useInference() {
  const [inputs, setInputs] = useState<StudentInputs>(DEFAULT_INPUTS);
  const [sampleSize, setSampleSize] = useState<SampleSize>(10000);
  const [seed, setSeed] = useState<number>(42);
  const [result, setResult] = useState<InferenceState>({
    exact: null,
    approximate: null,
    comparison: null,
    convergenceSeries: [],
    error: null,
    isLoading: false,
    hasRun: false,
  });

  const executeInference = useCallback(
    (
      targetInputs: StudentInputs,
      targetSampleSize: SampleSize,
      targetSeed: number,
    ) => {
      try {
        const evidence = buildEvidenceFromInputs(targetInputs);
        const qv = STUDENT_VARIABLES.PERFORMANCE;

        const exact = exactInference(studentNetwork, qv, evidence);
        const approximate = approximateInference(
          studentNetwork,
          qv,
          evidence,
          targetSampleSize,
          targetSeed,
        );
        const comparison = compareInference(
          studentNetwork,
          qv,
          evidence,
          targetSampleSize,
          targetSeed,
        );
        const convergenceSeries = compareAcrossSampleSizes(
          studentNetwork,
          qv,
          evidence,
          VALID_SAMPLE_SIZES,
          targetSeed,
        );

        setResult({
          exact,
          approximate,
          comparison,
          convergenceSeries,
          error: null,
          isLoading: false,
          hasRun: true,
        });
      } catch (err) {
        setResult(prev => ({
          ...prev,
          error: err instanceof Error ? err.message : 'Unknown inference error',
          isLoading: false,
          hasRun: true,
        }));
      }
    },
    [],
  );

  const timeoutRef = useRef<number | null>(null);

  // Automatically update predictions when inputs, sampleSize, or seed change
  useEffect(() => {
    executeInference(inputs, sampleSize, seed);
  }, [inputs, sampleSize, seed, executeInference]);

  // Clear pending timer on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Explicit trigger for Predict / Run Comparison button with brief loading feedback
  const runInference = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    setResult(prev => ({ ...prev, isLoading: true, error: null }));
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;
      executeInference(inputs, sampleSize, seed);
    }, 140);
  }, [inputs, sampleSize, seed, executeInference]);

  // Generate a new random seed to demonstrate stochastic variance in Likelihood Weighting
  const resampleWithNewSeed = useCallback(() => {
    const nextSeed = Math.floor(Math.random() * 90000) + 1000;
    setSeed(nextSeed);
  }, []);

  const resetSeed = useCallback(() => {
    setSeed(42);
  }, []);

  // Derived: Pass and Fail probabilities from Exact Inference
  const passProb = useMemo(
    () => result.exact?.posterior['Pass'] ?? null,
    [result.exact],
  );
  const failProb = useMemo(
    () => result.exact?.posterior['Fail'] ?? null,
    [result.exact],
  );

  // Predicted outcome label
  const outcome = useMemo<'Pass' | 'Fail' | null>(() => {
    if (passProb === null) return null;
    return passProb >= 0.5 ? 'Pass' : 'Fail';
  }, [passProb]);

  const evidence = useMemo(() => buildEvidenceFromInputs(inputs), [inputs]);

  // Counterfactual sensitivity: compute exact P(Pass) swing for each factor given current other evidence
  const sensitivity = useMemo<SensitivityFactor[]>(() => {
    const qv = STUDENT_VARIABLES.PERFORMANCE;
    const factors: {
      variableId: string;
      label: string;
      lowState: string;
      highState: string;
      lowLabel: string;
      highLabel: string;
    }[] = [
      {
        variableId: STUDENT_VARIABLES.ATTENDANCE,
        label: 'Attendance',
        lowState: 'Low',
        highState: 'High',
        lowLabel: 'Low',
        highLabel: 'High',
      },
      {
        variableId: STUDENT_VARIABLES.STUDY_HOURS,
        label: 'Study Hours',
        lowState: 'Low',
        highState: 'High',
        lowLabel: 'Low',
        highLabel: 'High',
      },
      {
        variableId: STUDENT_VARIABLES.PREVIOUS_GRADE,
        label: 'Previous Grade',
        lowState: 'Poor',
        highState: 'Good',
        lowLabel: 'Low (Poor)',
        highLabel: 'High (Good)',
      },
    ];

    return factors.map(f => {
      const otherEvidence: Evidence = { ...evidence };
      delete otherEvidence[f.variableId];

      const lowPassProb = getProbability(studentNetwork, qv, 'Pass', {
        ...otherEvidence,
        [f.variableId]: f.lowState,
      });
      const highPassProb = getProbability(studentNetwork, qv, 'Pass', {
        ...otherEvidence,
        [f.variableId]: f.highState,
      });

      return {
        variableId: f.variableId,
        label: f.label,
        lowLabel: f.lowLabel,
        highLabel: f.highLabel,
        lowPassProb,
        highPassProb,
        swing: highPassProb - lowPassProb,
      };
    });
  }, [evidence]);

  return {
    inputs,
    setInputs,
    evidence,
    sampleSize,
    setSampleSize,
    seed,
    resampleWithNewSeed,
    resetSeed,
    result,
    runInference,
    passProb,
    failProb,
    outcome,
    sensitivity,
  };
}
