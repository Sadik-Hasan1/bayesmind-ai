import { useState } from "react";
import {
  Play,
  Loader2,
  Sparkles,
  RotateCcw,
  GitCompareArrows,
  Info,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import { GlassCard } from "../ui/GlassCard.tsx";
import { ProbabilityBar } from "../ui/ProbabilityBar.tsx";
import { Badge } from "../ui/Badge.tsx";
import { SectionHeader } from "../ui/SectionHeader.tsx";
import { fmtPct, fmtProb, confidenceLabel } from "../../utils/formatters.ts";
import {
  DEFAULT_INPUTS,
  type AttendanceInput,
  type StudyHoursInput,
  type PreviousGradeInput,
  type StudentInputs,
  type InferenceState,
  type SensitivityFactor,
} from "../../hooks/useInference.ts";

interface Props {
  inputs: StudentInputs;
  setInputs: (inputs: StudentInputs) => void;
  result: InferenceState;
  passProb: number | null;
  failProb: number | null;
  outcome: "Pass" | "Fail" | null;
  sensitivity: SensitivityFactor[];
  onRun: () => void;
}

function OptionGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { label: string; value: T; desc: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p
        className="text-sm font-medium mb-2.5"
        style={{ color: "var(--text-secondary)" }}
      >
        {label}
      </p>

      <div className="grid grid-cols-3 gap-2" role="group" aria-label={label}>
        {options.map((opt) => {
          const active = value === opt.value;
          const isUnobserved = opt.value === "Unobserved";

          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={active}
              className="rounded-xl px-3 py-2.5 text-left transition-all duration-200"
              style={{
                background: active
                  ? isUnobserved
                    ? "rgba(240, 166, 75, 0.14)"
                    : "var(--brand-primary-15)"
                  : "var(--control-bg)",
                border: active
                  ? isUnobserved
                    ? "1px solid rgba(240, 166, 75, 0.45)"
                    : "1px solid rgba(118, 87, 246, 0.45)"
                  : "1px solid var(--glass-border)",
                cursor: "pointer",
              }}
            >
              <div
                className="text-xs sm:text-sm font-semibold mb-0.5"
                style={{
                  color: active
                    ? isUnobserved
                      ? "var(--color-warning)"
                      : "var(--text-primary)"
                    : "var(--text-secondary)",
                }}
              >
                {opt.label}
              </div>

              <div
                className="text-[11px] leading-tight"
                style={{ color: "var(--text-muted)" }}
              >
                {opt.desc}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  color,
  description,
}: {
  label: string;
  value: string;
  color: string;
  description: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-xl p-4"
      style={{
        background: "var(--control-bg)",
        border: "1px solid var(--glass-border)",
      }}
    >
      <p className="text-xs mb-2" style={{ color: "var(--text-secondary)" }}>
        {label}
      </p>

      <motion.p
        key={value}
        initial={reduceMotion ? false : { opacity: 0.4, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        className="heading text-2xl sm:text-3xl font-bold mono"
        style={{ color }}
      >
        {value}
      </motion.p>

      <p className="text-[11px] mt-1.5" style={{ color: "var(--text-muted)" }}>
        {description}
      </p>
    </motion.div>
  );
}

export function PredictionSection({
  inputs,
  setInputs,
  result,
  passProb,
  failProb,
  outcome,
  sensitivity,
  onRun,
}: Props) {
  const reduceMotion = useReducedMotion();

  const [selectedFactor, setSelectedFactor] = useState("Attendance");

  const hasResult = result.hasRun && result.exact !== null;

  const selectedSensitivity =
    sensitivity.find((item) => item.variableId === selectedFactor) ??
    sensitivity[0];

  const chartData =
    hasResult && passProb !== null && failProb !== null
      ? [
          {
            name: "Pass",
            probability: Number((passProb * 100).toFixed(2)),
            fill: "#25C79A",
          },
          {
            name: "Fail",
            probability: Number((failProb * 100).toFixed(2)),
            fill: "#F0624E",
          },
        ]
      : [];

  const inputSummary = [
    {
      label: "Attendance",
      value: inputs.attendance === "Unobserved" ? "Unknown" : inputs.attendance,
    },
    {
      label: "Study Hours",
      value: inputs.studyHours === "Unobserved" ? "Unknown" : inputs.studyHours,
    },
    {
      label: "Previous Grade",
      value:
        inputs.previousGrade === "Unobserved"
          ? "Unknown"
          : inputs.previousGrade,
    },
  ];

  return (
    <div className="section-wrap fade-in">
      <SectionHeader
        icon="🎯"
        title="Student Performance Predictor"
        subtitle="Explore student evidence, inspect Bayesian posterior probabilities, and compare hypothetical scenarios."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p
                className="text-xs font-medium tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                STUDENT PROFILE
              </p>
              <p
                className="text-xs mt-1"
                style={{ color: "var(--text-secondary)" }}
              >
                Configure observed evidence
              </p>
            </div>

            <button
              type="button"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="inline-flex items-center gap-1.5 text-xs transition-opacity hover:opacity-80"
              style={{ color: "var(--text-muted)" }}
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>

          <div className="space-y-5">
            <OptionGroup<AttendanceInput>
              label="Attendance"
              value={inputs.attendance}
              onChange={(v) => setInputs({ ...inputs, attendance: v })}
              options={[
                { label: "High", value: "High", desc: "≥ 75% classes" },
                { label: "Low", value: "Low", desc: "< 75% classes" },
                {
                  label: "Unknown",
                  value: "Unobserved",
                  desc: "Marginalize",
                },
              ]}
            />

            <OptionGroup<StudyHoursInput>
              label="Study Hours"
              value={inputs.studyHours}
              onChange={(v) => setInputs({ ...inputs, studyHours: v })}
              options={[
                { label: "High", value: "High", desc: "≥ 10 hrs/week" },
                { label: "Low", value: "Low", desc: "< 10 hrs/week" },
                {
                  label: "Unknown",
                  value: "Unobserved",
                  desc: "Marginalize",
                },
              ]}
            />

            <OptionGroup<PreviousGradeInput>
              label="Previous Academic Performance"
              value={inputs.previousGrade}
              onChange={(v) => setInputs({ ...inputs, previousGrade: v })}
              options={[
                {
                  label: "High (Good)",
                  value: "Good",
                  desc: "Grade B or above",
                },
                {
                  label: "Low (Poor)",
                  value: "Poor",
                  desc: "Grade C or below",
                },
                {
                  label: "Unknown",
                  value: "Unobserved",
                  desc: "Marginalize",
                },
              ]}
            />
          </div>

          <div
            className="mt-6 p-4 rounded-xl"
            style={{
              background: "var(--control-bg)",
              border: "1px solid var(--glass-border)",
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Info size={14} style={{ color: "var(--brand-cyan)" }} />
              <span
                className="text-xs font-semibold"
                style={{ color: "var(--text-secondary)" }}
              >
                CURRENT EVIDENCE
              </span>
            </div>

            <div className="space-y-2">
              {inputSummary.map((item) => (
                <div
                  key={item.label}
                  className="flex justify-between items-center text-xs"
                >
                  <span style={{ color: "var(--text-muted)" }}>
                    {item.label}
                  </span>
                  <span
                    className="font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onRun}
            disabled={result.isLoading}
            className="mt-6 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-70"
            style={{
              background:
                "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
              color: "white",
              border: "none",
              cursor: result.isLoading ? "wait" : "pointer",
              boxShadow: "0 4px 20px rgba(118,87,246,0.3)",
            }}
          >
            {result.isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Running Bayesian Inference...
              </>
            ) : (
              <>
                <Play size={16} fill="white" />
                Run Prediction
              </>
            )}
          </button>

          <p
            className="text-xs mt-4 text-center"
            style={{ color: "var(--text-muted)" }}
          >
            Illustrative CPT · Exact inference relative to the defined model
          </p>
        </GlassCard>

        <div className="space-y-4">
          {result.error && (
            <GlassCard className="p-5" glow="fail">
              <p
                className="text-sm font-semibold mb-1"
                style={{ color: "var(--color-fail)" }}
              >
                Inference Error
              </p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {result.error}
              </p>
            </GlassCard>
          )}

          {!hasResult && !result.error && (
            <GlassCard className="p-8 text-center">
              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : { y: [0, -6, 0], opacity: [0.8, 1, 0.8] }
                }
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{
                  background: "var(--brand-primary-15)",
                  color: "var(--brand-lavender)",
                }}
              >
                <Sparkles size={25} />
              </motion.div>

              <h3
                className="font-semibold text-base mb-2"
                style={{ color: "var(--text-primary)" }}
              >
                Awaiting Prediction
              </h3>

              <p
                className="text-sm max-w-xs mx-auto"
                style={{ color: "var(--text-secondary)" }}
              >
                Configure the student profile and run Bayesian inference to
                inspect the predicted performance distribution.
              </p>
            </GlassCard>
          )}

          {hasResult &&
            result.exact &&
            passProb !== null &&
            failProb !== null && (
              <>
                <GlassCard
                  className="p-5"
                  glow={outcome === "Pass" ? "pass" : "fail"}
                >
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <p
                        className="text-xs font-medium tracking-wider"
                        style={{ color: "var(--text-muted)" }}
                      >
                        POSTERIOR PREDICTION
                      </p>
                      <p
                        className="text-xs mt-1"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        Exact Bayesian inference
                      </p>
                    </div>

                    <Badge
                      label={outcome === "Pass" ? "✓ Pass" : "✗ Fail"}
                      variant={outcome === "Pass" ? "pass" : "fail"}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <MetricCard
                      label="Pass Probability"
                      value={fmtPct(passProb, 1)}
                      color="var(--color-pass)"
                      description="P(Pass | Evidence)"
                    />

                    <MetricCard
                      label="Fail Probability"
                      value={fmtPct(failProb, 1)}
                      color="var(--color-fail)"
                      description="P(Fail | Evidence)"
                    />
                  </div>

                  <div className="space-y-3">
                    <ProbabilityBar
                      label="Pass"
                      value={passProb}
                      color="pass"
                    />
                    <ProbabilityBar
                      label="Fail"
                      value={failProb}
                      color="fail"
                    />
                  </div>

                  <div
                    className="mt-5 pt-4 border-t flex justify-between items-center"
                    style={{ borderColor: "var(--glass-border)" }}
                  >
                    <span
                      className="text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Dominant outcome
                    </span>

                    <span
                      className="text-sm font-bold"
                      style={{
                        color:
                          outcome === "Pass"
                            ? "var(--color-pass)"
                            : "var(--color-fail)",
                      }}
                    >
                      {outcome}
                    </span>
                  </div>
                </GlassCard>

                <GlassCard className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p
                      className="text-xs font-medium tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      POSTERIOR DISTRIBUTION
                    </p>

                    <span
                      className="text-xs mono"
                      style={{ color: "var(--brand-lavender)" }}
                    >
                      {confidenceLabel(Math.max(passProb, failProb))}
                    </span>
                  </div>

                  <ResponsiveContainer width="100%" height={145}>
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{
                        top: 0,
                        right: 20,
                        left: 0,
                        bottom: 0,
                      }}
                    >
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tick={{
                          fill: "var(--text-muted)",
                          fontSize: 11,
                        }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${v}%`}
                      />

                      <YAxis
                        type="category"
                        dataKey="name"
                        width={46}
                        tick={{
                          fill: "var(--text-secondary)",
                          fontSize: 12,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "var(--bg-surface)",
                          border: "1px solid var(--glass-border)",
                          borderRadius: 10,
                          color: "var(--text-primary)",
                          fontSize: 12,
                        }}
                        formatter={(value: number) => [
                          `${value}%`,
                          "Posterior",
                        ]}
                      />

                      <Bar
                        dataKey="probability"
                        radius={[0, 6, 6, 0]}
                        barSize={23}
                      >
                        {chartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>

                  <div
                    className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t"
                    style={{ borderColor: "var(--glass-border)" }}
                  >
                    <div>
                      <span
                        className="text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Exact P(Pass):{" "}
                      </span>
                      <span
                        className="mono text-xs font-medium"
                        style={{ color: "var(--color-pass)" }}
                      >
                        {fmtProb(passProb)}
                      </span>
                    </div>

                    <div className="text-right">
                      <span
                        className="text-xs"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Exact P(Fail):{" "}
                      </span>
                      <span
                        className="mono text-xs font-medium"
                        style={{ color: "var(--color-fail)" }}
                      >
                        {fmtProb(failProb)}
                      </span>
                    </div>
                  </div>
                </GlassCard>

                <GlassCard className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles
                      size={15}
                      style={{ color: "var(--brand-cyan)" }}
                    />

                    <span
                      className="text-xs font-semibold tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      WHY THIS PREDICTION?
                    </span>
                  </div>

                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {result.exact.explanation}
                  </p>

                  <div
                    className="mt-4 p-3 rounded-xl text-xs leading-relaxed"
                    style={{
                      background: "var(--brand-primary-15)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <strong style={{ color: "var(--brand-lavender)" }}>
                      Model interpretation:
                    </strong>{" "}
                    The posterior probability is calculated using the configured
                    evidence and the illustrative conditional probability table.
                    It is not a verified real-world prediction.
                  </div>
                </GlassCard>

                <GlassCard className="p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <GitCompareArrows
                      size={16}
                      style={{ color: "var(--brand-cyan)" }}
                    />

                    <p
                      className="text-xs font-semibold tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      WHAT-IF SCENARIO STUDIO
                    </p>
                  </div>

                  <p
                    className="text-xs mb-4"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Select a factor to compare its low and high states while
                    keeping the other evidence unchanged.
                  </p>

                  {sensitivity.length > 0 && (
                    <>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {sensitivity.map((item) => {
                          const active = selectedFactor === item.variableId;

                          return (
                            <button
                              key={item.variableId}
                              type="button"
                              onClick={() => setSelectedFactor(item.variableId)}
                              aria-pressed={active}
                              className="px-3 py-2 rounded-lg text-xs font-medium transition-all"
                              style={{
                                background: active
                                  ? "var(--brand-primary-15)"
                                  : "var(--control-bg)",
                                color: active
                                  ? "var(--text-primary)"
                                  : "var(--text-secondary)",
                                border: active
                                  ? "1px solid rgba(118,87,246,0.55)"
                                  : "1px solid var(--glass-border)",
                              }}
                            >
                              {item.label}
                            </button>
                          );
                        })}
                      </div>

                      {selectedSensitivity && (
                        <motion.div
                          key={selectedSensitivity.variableId}
                          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <div className="grid grid-cols-2 gap-3">
                            <div
                              className="p-3 rounded-xl"
                              style={{
                                background: "var(--control-bg)",
                                border: "1px solid var(--glass-border)",
                              }}
                            >
                              <p
                                className="text-xs mb-2"
                                style={{ color: "var(--text-muted)" }}
                              >
                                {selectedSensitivity.lowLabel}
                              </p>

                              <p
                                className="mono text-xl font-bold"
                                style={{ color: "var(--color-fail)" }}
                              >
                                {fmtPct(selectedSensitivity.lowPassProb, 1)}
                              </p>

                              <p
                                className="text-[10px] mt-1"
                                style={{ color: "var(--text-muted)" }}
                              >
                                Pass probability
                              </p>
                            </div>

                            <div
                              className="p-3 rounded-xl"
                              style={{
                                background: "var(--control-bg)",
                                border: "1px solid var(--glass-border)",
                              }}
                            >
                              <p
                                className="text-xs mb-2"
                                style={{ color: "var(--text-muted)" }}
                              >
                                {selectedSensitivity.highLabel}
                              </p>

                              <p
                                className="mono text-xl font-bold"
                                style={{ color: "var(--color-pass)" }}
                              >
                                {fmtPct(selectedSensitivity.highPassProb, 1)}
                              </p>

                              <p
                                className="text-[10px] mt-1"
                                style={{ color: "var(--text-muted)" }}
                              >
                                Pass probability
                              </p>
                            </div>
                          </div>

                          <div
                            className="mt-3 p-3 rounded-xl flex items-center justify-between gap-3"
                            style={{
                              background: "var(--brand-primary-15)",
                              border: "1px solid var(--glass-border)",
                            }}
                          >
                            <div>
                              <p
                                className="text-xs font-semibold"
                                style={{ color: "var(--text-primary)" }}
                              >
                                Probability swing
                              </p>
                              <p
                                className="text-[10px] mt-1"
                                style={{ color: "var(--text-muted)" }}
                              >
                                High state minus low state
                              </p>
                            </div>

                            <span
                              className="mono text-sm font-bold"
                              style={{
                                color:
                                  selectedSensitivity.swing >= 0
                                    ? "var(--color-pass)"
                                    : "var(--color-fail)",
                              }}
                            >
                              {selectedSensitivity.swing >= 0 ? "+" : ""}
                              {(selectedSensitivity.swing * 100).toFixed(1)} pts
                            </span>
                          </div>

                          <div className="mt-4">
                            <p
                              className="text-xs mb-2"
                              style={{ color: "var(--text-muted)" }}
                            >
                              Scenario probability comparison
                            </p>

                            <div className="space-y-3">
                              <ProbabilityBar
                                label={selectedSensitivity.lowLabel}
                                value={selectedSensitivity.lowPassProb}
                                color="fail"
                              />

                              <ProbabilityBar
                                label={selectedSensitivity.highLabel}
                                value={selectedSensitivity.highPassProb}
                                color="pass"
                              />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </>
                  )}

                  <p
                    className="text-[10px] mt-4 leading-relaxed"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Ceteris paribus analysis: only the selected factor changes.
                    These are conditional model scenarios, not causal effects or
                    guarantees of student outcomes.
                  </p>
                </GlassCard>

                <GlassCard className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className="text-xs font-semibold tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      FACTOR SENSITIVITY OVERVIEW
                    </span>

                    <span
                      className="text-[10px]"
                      style={{ color: "var(--brand-cyan)" }}
                    >
                      Exact comparison
                    </span>
                  </div>

                  <div className="space-y-3">
                    {sensitivity.map((item) => {
                      const positive = item.swing >= 0;

                      return (
                        <div
                          key={item.variableId}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl"
                          style={{
                            background: "var(--control-bg)",
                            border: "1px solid var(--glass-border)",
                          }}
                        >
                          <div className="min-w-0">
                            <p
                              className="text-xs font-semibold"
                              style={{ color: "var(--text-primary)" }}
                            >
                              {item.label}
                            </p>

                            <p
                              className="text-[10px] mt-1"
                              style={{ color: "var(--text-muted)" }}
                            >
                              {item.lowLabel}: {fmtPct(item.lowPassProb)}
                              {" → "}
                              {item.highLabel}: {fmtPct(item.highPassProb)}
                            </p>
                          </div>

                          <span
                            className="mono text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0"
                            style={{
                              background: positive
                                ? "var(--color-pass-15)"
                                : "var(--color-fail-15)",
                              color: positive
                                ? "var(--color-pass)"
                                : "var(--color-fail)",
                            }}
                          >
                            {positive ? "+" : ""}
                            {(item.swing * 100).toFixed(1)} pts
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </GlassCard>
              </>
            )}
        </div>
      </div>
    </div>
  );
}
