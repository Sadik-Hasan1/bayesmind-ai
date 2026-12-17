// PredictionSection.tsx — Student input panel + live Bayesian prediction results
import { Play, Loader2, Sparkles, RotateCcw } from "lucide-react";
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
  const hasResult = result.hasRun && result.exact !== null;

  const chartData =
    hasResult && passProb !== null && failProb !== null
      ? [
          {
            name: "Pass",
            probability: parseFloat((passProb * 100).toFixed(2)),
            fill: "#25C79A",
          },
          {
            name: "Fail",
            probability: parseFloat((failProb * 100).toFixed(2)),
            fill: "#F0624E",
          },
        ]
      : [];

  return (
    <div className="section-wrap fade-in">
      <SectionHeader
        icon="🎯"
        title="Student Performance Predictor"
        subtitle="Configure observed evidence below. Predictions update live via the Bayesian inference engine."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Input Panel ── */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-5">
            <p
              className="text-xs font-medium tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              STUDENT PROFILE INPUTS
            </p>
            <button
              type="button"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="inline-flex items-center gap-1 text-xs transition-opacity hover:opacity-80"
              style={{ color: "var(--text-muted)" }}
            >
              <RotateCcw size={12} /> Reset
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
                { label: "Unknown", value: "Unobserved", desc: "Marginalize" },
              ]}
            />

            <OptionGroup<StudyHoursInput>
              label="Study Hours"
              value={inputs.studyHours}
              onChange={(v) => setInputs({ ...inputs, studyHours: v })}
              options={[
                { label: "High", value: "High", desc: "≥ 10 hrs/week" },
                { label: "Low", value: "Low", desc: "< 10 hrs/week" },
                { label: "Unknown", value: "Unobserved", desc: "Marginalize" },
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
                { label: "Unknown", value: "Unobserved", desc: "Marginalize" },
              ]}
            />
          </div>

          {/* Predict button */}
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
                Predict Performance
              </>
            )}
          </button>

          {/* Model disclaimer */}
          <p
            className="text-xs mt-4 text-center"
            style={{ color: "var(--text-muted)" }}
          >
            Uses illustrative CPT probabilities · Exact relative to defined
            model only
          </p>
        </GlassCard>

        {/* ── Results Panel ── */}
        <div className="space-y-4">
          {result.error && (
            <GlassCard className="p-5" glow="fail">
              <p
                className="text-sm font-medium mb-1"
                style={{ color: "var(--color-fail)" }}
              >
                Inference Error
              </p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {result.error}
              </p>
            </GlassCard>
          )}

          {hasResult &&
            result.exact &&
            passProb !== null &&
            failProb !== null && (
              <>
                {/* Outcome & bars */}
                <GlassCard
                  className="p-5"
                  glow={outcome === "Pass" ? "pass" : "fail"}
                >
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className="text-xs font-medium tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      PREDICTED OUTCOME
                    </span>
                    <Badge
                      label={outcome === "Pass" ? "✓ Pass" : "✗ Fail"}
                      variant={outcome === "Pass" ? "pass" : "fail"}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-5">
                    <div
                      className="rounded-xl p-3.5"
                      style={{
                        background: "rgba(37, 199, 154, 0.08)",
                        border: "1px solid rgba(37, 199, 154, 0.2)",
                      }}
                    >
                      <div
                        className="text-xs mb-1"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        Pass Probability
                      </div>
                      <div
                        className="heading text-2xl font-bold mono"
                        style={{ color: "var(--color-pass)" }}
                      >
                        {fmtPct(passProb, 1)}
                      </div>
                    </div>
                    <div
                      className="rounded-xl p-3.5"
                      style={{
                        background: "rgba(240, 98, 78, 0.08)",
                        border: "1px solid rgba(240, 98, 78, 0.2)",
                      }}
                    >
                      <div
                        className="text-xs mb-1"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        Fail Probability
                      </div>
                      <div
                        className="heading text-2xl font-bold mono"
                        style={{ color: "var(--color-fail)" }}
                      >
                        {fmtPct(failProb, 1)}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <ProbabilityBar
                      label="Pass Probability"
                      value={passProb}
                      color="pass"
                    />
                    <ProbabilityBar
                      label="Fail Probability"
                      value={failProb}
                      color="fail"
                    />
                  </div>
                </GlassCard>

                {/* Recharts Probability Distribution + Technical metrics */}
                <GlassCard className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <p
                      className="text-xs font-medium tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      POSTERIOR DISTRIBUTION CHART
                    </p>
                    <span
                      className="text-xs mono"
                      style={{ color: "var(--brand-lavender)" }}
                    >
                      Confidence:{" "}
                      {confidenceLabel(Math.max(passProb, failProb))}
                    </span>
                  </div>

                  <ResponsiveContainer width="100%" height={120}>
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 0, right: 20, left: 0, bottom: 0 }}
                    >
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={46}
                        tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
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
                        barSize={22}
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

                {/* Explanation */}
                <GlassCard className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles
                      size={13}
                      style={{ color: "var(--brand-cyan)" }}
                    />
                    <span
                      className="text-xs font-medium tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      INFERENCE EXPLANATION
                    </span>
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {result.exact.explanation}
                  </p>
                </GlassCard>

                {/* Sensitivity Analysis */}
                <GlassCard className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="text-xs font-medium tracking-wider"
                      style={{ color: "var(--text-muted)" }}
                    >
                      WHAT-IF FACTOR SENSITIVITY (P(PASS) SWING)
                    </span>
                    <span
                      className="text-[11px]"
                      style={{ color: "var(--brand-cyan)" }}
                    >
                      Exact Ceteris Paribus
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {sensitivity.map((item) => (
                      <div
                        key={item.variableId}
                        className="rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                        style={{
                          background: "var(--control-bg)",
                          border: "1px solid var(--glass-border)",
                        }}
                      >
                        <div>
                          <div
                            className="text-xs font-semibold"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {item.label}
                          </div>
                          <div
                            className="text-[11px]"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {item.lowLabel}: {fmtPct(item.lowPassProb)} →{" "}
                            {item.highLabel}: {fmtPct(item.highPassProb)}
                          </div>
                        </div>
                        <span
                          className="mono text-xs font-semibold px-2.5 py-1 rounded-lg"
                          style={{
                            background: "var(--color-pass-15)",
                            color: "var(--color-pass)",
                          }}
                        >
                          {item.swing >= 0 ? "+" : ""}
                          {(item.swing * 100).toFixed(1)} pts
                        </span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </>
            )}
        </div>
      </div>
    </div>
  );
}
