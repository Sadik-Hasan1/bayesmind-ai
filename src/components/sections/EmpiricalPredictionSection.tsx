import { useState } from "react";
import { Activity, GraduationCap, Info } from "lucide-react";
import {
  empiricalStudentNetwork,
  EMPIRICAL_THRESHOLDS,
} from "../../engine/index.ts";
import { exactInference } from "../../engine/ExactInference.ts";
import type { Evidence } from "../../engine/types.ts";
import { GlassCard } from "../ui/GlassCard.tsx";
import { SectionHeader } from "../ui/SectionHeader.tsx";

type InputState = "High" | "Low";

export function EmpiricalPredictionSection() {
  const [attendance, setAttendance] = useState<InputState>("High");
  const [studyHours, setStudyHours] = useState<InputState>("High");
  const [previousSGPA, setPreviousSGPA] = useState<InputState>("High");
  const [result, setResult] = useState<{
    higher: number;
    lower: number;
  } | null>(null);

  const runPrediction = () => {
    const evidence: Evidence = {
      Attendance: attendance,
      StudyHours: studyHours,
      PreviousSGPA: previousSGPA,
    };

    const inference = exactInference(
      empiricalStudentNetwork,
      "CGPACategory",
      evidence,
    );

    setResult({
      higher: inference.posterior.Higher ?? 0,
      lower: inference.posterior.Lower ?? 0,
    });
  };

  const selectClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none focus:border-violet-400";

  return (
    <div className="space-y-6">
      <SectionHeader title="Empirical CGPA Model" />

      <div className="grid gap-4 sm:grid-cols-2">
        <GlassCard>
          <div className="flex items-center gap-3">
            <GraduationCap className="text-violet-400" size={24} />
            <div>
              <p className="text-sm text-slate-400">Training records</p>
              <p className="text-2xl font-semibold text-white">
                {EMPIRICAL_THRESHOLDS.trainingRecords.toLocaleString()}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <Activity className="text-cyan-400" size={24} />
            <div>
              <p className="text-sm text-slate-400">Target classification</p>
              <p className="text-lg font-semibold text-white">
                Higher / Lower CGPA
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <h3 className="mb-5 text-lg font-semibold text-white">
          Student Information
        </h3>

        <div className="grid gap-5 md:grid-cols-3">
          <label className="text-sm text-slate-300">
            Class Attendance
            <select
              className={selectClass}
              value={attendance}
              onChange={(event) =>
                setAttendance(event.target.value as InputState)
              }
            >
              <option value="High">High (above 90%)</option>
              <option value="Low">Low (90% or below)</option>
            </select>
          </label>

          <label className="text-sm text-slate-300">
            Daily Study Hours
            <select
              className={selectClass}
              value={studyHours}
              onChange={(event) =>
                setStudyHours(event.target.value as InputState)
              }
            >
              <option value="High">High (above 2 hours)</option>
              <option value="Low">Low (2 hours or below)</option>
            </select>
          </label>

          <label className="text-sm text-slate-300">
            Previous SGPA
            <select
              className={selectClass}
              value={previousSGPA}
              onChange={(event) =>
                setPreviousSGPA(event.target.value as InputState)
              }
            >
              <option value="High">High (above 2.68)</option>
              <option value="Low">Low (2.68 or below)</option>
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={runPrediction}
          className="mt-6 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          Run Empirical Prediction
        </button>
      </GlassCard>

      {result && (
        <GlassCard>
          <h3 className="mb-5 text-lg font-semibold text-white">
            Prediction Results
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5">
              <p className="text-sm text-slate-400">Higher CGPA probability</p>
              <p className="mt-2 text-3xl font-bold text-emerald-400">
                {(result.higher * 100).toFixed(2)}%
              </p>
            </div>

            <div className="rounded-xl border border-rose-400/20 bg-rose-400/5 p-5">
              <p className="text-sm text-slate-400">Lower CGPA probability</p>
              <p className="mt-2 text-3xl font-bold text-rose-400">
                {(result.lower * 100).toFixed(2)}%
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-300">
            Model classification:{" "}
            <strong className="text-white">
              {result.higher >= result.lower ? "Higher CGPA" : "Lower CGPA"}
            </strong>
          </p>
        </GlassCard>
      )}

      <div className="flex gap-3 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4">
        <Info className="mt-0.5 shrink-0 text-cyan-400" size={19} />
        <div className="text-xs leading-relaxed text-slate-400">
          <p className="font-semibold text-slate-200">Research note</p>
          This model uses an empirical Bayesian Network estimated from 1,152
          complete records. High/Low categories use training-data thresholds.
          Higher CGPA means current CGPA ≥ 3.25. Predictions are statistical
          estimates from this dataset, not guarantees of individual outcomes.
        </div>
      </div>
    </div>
  );
}
