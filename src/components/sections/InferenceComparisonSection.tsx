// InferenceComparisonSection.tsx — Exact vs. Approximate inference comparison & convergence charts
import { Shuffle, Play, Loader2 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { GlassCard } from "../ui/GlassCard.tsx";
import { Badge } from "../ui/Badge.tsx";
import { SectionHeader } from "../ui/SectionHeader.tsx";
import { fmtPct, fmtEpsilon, fmtN } from "../../utils/formatters.ts";
import { VALID_SAMPLE_SIZES } from "../../engine/index.ts";
import type { InferenceState } from "../../hooks/useInference.ts";
import type { SampleSize } from "../../engine/index.ts";

interface Props {
  result: InferenceState;
  sampleSize: SampleSize;
  setSampleSize: (n: SampleSize) => void;
  seed: number;
  onResampleSeed: () => void;
  onRun: () => void;
}

const CHART_STYLE = {
  fontFamily: "'Inter', sans-serif",
  fontSize: 11,
};

export function InferenceComparisonSection({
  result,
  sampleSize,
  setSampleSize,
  seed,
  onResampleSeed,
  onRun,
}: Props) {
  const hasResult = result.hasRun && result.comparison !== null;
  const cmp = result.comparison;

  // Bar chart data (Exact vs Approximate at selected N)
  const barData = cmp
    ? cmp.stateComparisons.map((sc) => ({
        name: sc.state,
        Exact: parseFloat((sc.exactProbability * 100).toFixed(2)),
        Approximate: parseFloat((sc.approximateProbability * 100).toFixed(2)),
      }))
    : [];

  // Error cards per state
  const errorData = cmp
    ? cmp.stateComparisons.map((sc) => ({
        state: sc.state,
        absError: sc.absoluteError,
        pctError: parseFloat((sc.absoluteError * 100).toFixed(3)),
      }))
    : [];

  // Convergence chart data across 1,000 -> 5,000 -> 10,000 -> 50,000
  const exactPassPct = cmp
    ? parseFloat(
        (
          (cmp.stateComparisons.find((s) => s.state === "Pass")
            ?.exactProbability ?? 0) * 100
        ).toFixed(2),
      )
    : 0;

  const convergenceData = result.convergenceSeries.map((item) => {
    const passComp = item.stateComparisons.find((s) => s.state === "Pass");
    return {
      samples: fmtN(item.sampleCount),
      exactPass: parseFloat(
        ((passComp?.exactProbability ?? 0) * 100).toFixed(2),
      ),
      approxPass: parseFloat(
        ((passComp?.approximateProbability ?? 0) * 100).toFixed(2),
      ),
      epsilonPct: parseFloat(((passComp?.absoluteError ?? 0) * 100).toFixed(3)),
    };
  });

  return (
    <div className="section-wrap fade-in">
      <SectionHeader
        icon="📊"
        title="Inference Comparison"
        subtitle="Compare mathematically exact inference (enumeration) against stochastic approximate inference (likelihood weighting)."
      />

      {/* Controls: sample size selector + seed + run */}
      <GlassCard className="p-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p
              className="text-xs font-medium mb-2 tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              SAMPLE SIZE (N)
            </p>
            <div className="flex flex-wrap gap-2">
              {VALID_SAMPLE_SIZES.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setSampleSize(n)}
                  aria-pressed={sampleSize === n}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 mono"
                  style={{
                    background:
                      sampleSize === n
                        ? "var(--brand-primary-15)"
                        : "var(--control-bg)",
                    border:
                      sampleSize === n
                        ? "1px solid rgba(118,87,246,0.45)"
                        : "1px solid var(--glass-border)",
                    color:
                      sampleSize === n
                        ? "var(--brand-lavender)"
                        : "var(--text-secondary)",
                    cursor: "pointer",
                  }}
                >
                  {fmtN(n)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onResampleSeed}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors"
              style={{
                background: "var(--control-bg)",
                border: "1px solid var(--glass-border)",
                color: "var(--text-secondary)",
                cursor: "pointer",
              }}
              title="Run Likelihood Weighting with a different random seed"
            >
              <Shuffle size={14} />
              New Seed ({seed})
            </button>

            <button
              type="button"
              onClick={onRun}
              disabled={result.isLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-70"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
                color: "white",
                border: "none",
                cursor: result.isLoading ? "wait" : "pointer",
                boxShadow: "0 2px 12px rgba(118,87,246,0.3)",
              }}
            >
              {result.isLoading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Sampling...
                </>
              ) : (
                <>
                  <Play size={14} fill="white" />
                  Run Comparison
                </>
              )}
            </button>
          </div>
        </div>
      </GlassCard>

      {result.error && (
        <GlassCard className="p-5 mb-6" glow="fail">
          <p
            className="text-sm font-medium mb-1"
            style={{ color: "var(--color-fail)" }}
          >
            Comparison Error
          </p>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {result.error}
          </p>
        </GlassCard>
      )}

      {!hasResult && !result.error && (
        <GlassCard className="p-10 text-center">
          <div className="text-3xl mb-3">⚖️</div>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Select a sample size and click <strong>Run Comparison</strong>
          </p>
        </GlassCard>
      )}

      {hasResult && cmp && (
        <>
          {/* Side-by-side Exact vs Approximate cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Exact */}
            <GlassCard className="p-5" glow="primary">
              <div className="flex items-center justify-between mb-4">
                <span
                  className="text-xs font-medium tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  EXACT INFERENCE
                </span>
                <Badge label="Enumeration" variant="primary" />
              </div>
              {cmp.stateComparisons.map((sc) => (
                <div
                  key={sc.state}
                  className="flex justify-between items-center mb-2"
                >
                  <span
                    className="text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    P({sc.state} | evidence)
                  </span>
                  <span
                    className="mono font-medium text-sm"
                    style={{
                      color:
                        sc.state === "Pass"
                          ? "var(--color-pass)"
                          : "var(--color-fail)",
                    }}
                  >
                    {fmtPct(sc.exactProbability, 4)}
                  </span>
                </div>
              ))}
              <div
                className="mt-3 pt-3 text-xs"
                style={{
                  borderTop: "1px solid var(--glass-border)",
                  color: "var(--text-muted)",
                }}
              >
                Exact within defined model · Deterministic
              </div>
            </GlassCard>

            {/* Approximate */}
            <GlassCard className="p-5" glow="primary">
              <div className="flex items-center justify-between mb-4">
                <span
                  className="text-xs font-medium tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  LIKELIHOOD WEIGHTING
                </span>
                <Badge label={`N = ${fmtN(cmp.sampleCount)}`} variant="cyan" />
              </div>
              {cmp.stateComparisons.map((sc) => (
                <div
                  key={sc.state}
                  className="flex justify-between items-center mb-2"
                >
                  <span
                    className="text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    P({sc.state} | evidence) ≈
                  </span>
                  <span
                    className="mono font-medium text-sm"
                    style={{
                      color:
                        sc.state === "Pass"
                          ? "var(--color-pass)"
                          : "var(--color-fail)",
                    }}
                  >
                    {fmtPct(sc.approximateProbability, 4)}
                  </span>
                </div>
              ))}
              <div
                className="mt-3 pt-3 text-xs"
                style={{
                  borderTop: "1px solid var(--glass-border)",
                  color: "var(--text-muted)",
                }}
              >
                Stochastic Monte Carlo · Seed = {cmp.seed}
              </div>
            </GlassCard>
          </div>

          {/* Absolute error */}
          <GlassCard className="p-5 mb-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <span
                  className="text-xs font-medium tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  ABSOLUTE ERROR{" "}
                </span>
                <span
                  className="mono text-xs"
                  style={{ color: "var(--brand-lavender)" }}
                >
                  ε = |P_exact − P_approx|
                </span>
              </div>
              <Badge
                label={`max ε = ${fmtEpsilon(cmp.maxAbsoluteError)}`}
                variant={
                  cmp.maxAbsoluteError < 0.01
                    ? "pass"
                    : cmp.maxAbsoluteError < 0.03
                      ? "warning"
                      : "fail"
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {errorData.map((e) => (
                <div
                  key={e.state}
                  className="rounded-xl p-4 flex items-center justify-between"
                  style={{
                    background: "var(--control-bg)",
                    border: "1px solid var(--glass-border)",
                  }}
                >
                  <div>
                    <div
                      className="text-xs mb-1"
                      style={{ color: "var(--text-muted)" }}
                    >
                      ε for {e.state}
                    </div>
                    <div
                      className="mono text-xl font-bold"
                      style={{
                        color:
                          e.pctError < 1
                            ? "var(--color-pass)"
                            : e.pctError < 3
                              ? "var(--color-warning)"
                              : "var(--color-fail)",
                      }}
                    >
                      {fmtEpsilon(e.absError)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="text-[11px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Percentage pts
                    </div>
                    <div
                      className="mono text-sm font-medium"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {e.pctError.toFixed(3)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs mt-3" style={{ color: "var(--text-muted)" }}>
              Approximate inference is stochastic — error does not necessarily
              decrease monotonically on every sample-size step for a fixed seed,
              though variance decreases as ~1/√N on average.
            </p>
          </GlassCard>

          {/* Charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Probability Comparison Bar Chart */}
            <GlassCard className="p-5">
              <p
                className="text-xs font-medium mb-4 tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                PROBABILITY COMPARISON (N = {fmtN(cmp.sampleCount)})
              </p>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={barData} style={CHART_STYLE}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--chart-grid-color)"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--chart-text-color)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "var(--chart-text-color)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--glass-border)",
                      borderRadius: 10,
                      color: "var(--text-primary)",
                      fontSize: 12,
                    }}
                    formatter={(value: number) => [`${value}%`]}
                  />
                  <Legend
                    wrapperStyle={{
                      color: "var(--text-secondary)",
                      fontSize: 11,
                    }}
                  />
                  <Bar dataKey="Exact" fill="#7657F6" radius={[6, 6, 0, 0]} />
                  <Bar
                    dataKey="Approximate"
                    fill="#36B8D4"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </GlassCard>

            {/* Convergence across sample sizes */}
            <GlassCard className="p-5">
              <p
                className="text-xs font-medium mb-4 tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                CONVERGENCE ACROSS SAMPLE SIZES — P(PASS)
              </p>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={convergenceData} style={CHART_STYLE}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--chart-grid-color)"
                  />
                  <XAxis
                    dataKey="samples"
                    tick={{ fill: "var(--chart-text-color)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "var(--chart-text-color)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--glass-border)",
                      borderRadius: 10,
                      color: "var(--text-primary)",
                      fontSize: 12,
                    }}
                    formatter={(value: number, name: string) => [
                      `${value}%`,
                      name === "approxPass"
                        ? "Approx P(Pass)"
                        : "Exact P(Pass)",
                    ]}
                  />
                  <Legend
                    wrapperStyle={{
                      color: "var(--text-secondary)",
                      fontSize: 11,
                    }}
                  />
                  <ReferenceLine
                    y={exactPassPct}
                    stroke="var(--brand-lavender)"
                    strokeDasharray="4 4"
                    label={{
                      value: `Exact ${exactPassPct}%`,
                      fill: "var(--brand-lavender)",
                      fontSize: 10,
                      position: "insideTopRight",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="approxPass"
                    name="Approx P(Pass)"
                    stroke="#36B8D4"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#36B8D4" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </GlassCard>
          </div>

          {/* Explanation note */}
          <GlassCard className="p-4">
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              <strong style={{ color: "var(--brand-lavender)" }}>
                About these results:
              </strong>{" "}
              Exact inference enumerates all variable worlds and produces the
              exact posterior relative to the defined model and CPT values.
              Likelihood weighting draws {fmtN(cmp.sampleCount)} weighted
              samples in topological order. Try setting one or more inputs to{" "}
              <em>Unknown</em> in the Prediction tab to see how both algorithms
              marginalize hidden variables.
            </p>
          </GlassCard>
        </>
      )}
    </div>
  );
}
