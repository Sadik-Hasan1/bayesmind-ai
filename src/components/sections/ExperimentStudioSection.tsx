import { useState } from "react";
import {
  Activity,
  Play,
  RotateCcw,
  FlaskConical,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { GlassCard } from "../ui/GlassCard.tsx";
import { Badge } from "../ui/Badge.tsx";
import { SectionHeader } from "../ui/SectionHeader.tsx";
import {
  compareInference,
  studentNetwork,
  STUDENT_VARIABLES,
  VALID_SAMPLE_SIZES,
} from "../../engine/index.ts";
import type {
  Evidence,
  InferenceComparison,
  SampleSize,
} from "../../engine/index.ts";

interface Props {
  evidence: Evidence;
}

interface ExperimentRun {
  run: number;
  seed: number;
  passProbability: number;
  failProbability: number;
  maxError: number;
  meanError: number;
}

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(value);

const formatPercent = (value: number, digits = 3) =>
  `${(value * 100).toFixed(digits)}%`;

export function ExperimentStudioSection({ evidence }: Props) {
  const [sampleSize, setSampleSize] = useState<SampleSize>(10000);
  const [runCount, setRunCount] = useState(10);
  const [baseSeed, setBaseSeed] = useState(42);
  const [runs, setRuns] = useState<ExperimentRun[]>([]);
  const [exactPass, setExactPass] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runExperiment = () => {
    setIsRunning(true);
    setError(null);

    try {
      const nextRuns: ExperimentRun[] = [];
      let exactProbability: number | null = null;

      for (let i = 0; i < runCount; i++) {
        const seed = baseSeed + i;
        const comparison: InferenceComparison = compareInference(
          studentNetwork,
          STUDENT_VARIABLES.PERFORMANCE,
          evidence,
          sampleSize,
          seed,
        );

        const pass = comparison.stateComparisons.find(
          (item) => item.state === "Pass",
        );
        const fail = comparison.stateComparisons.find(
          (item) => item.state === "Fail",
        );

        if (!pass || !fail) {
          throw new Error("The inference engine did not return Pass/Fail states.");
        }

        exactProbability = pass.exactProbability;

        const meanError =
          comparison.stateComparisons.reduce(
            (sum, item) => sum + item.absoluteError,
            0,
          ) / comparison.stateComparisons.length;

        nextRuns.push({
          run: i + 1,
          seed,
          passProbability: pass.approximateProbability,
          failProbability: fail.approximateProbability,
          maxError: comparison.maxAbsoluteError,
          meanError,
        });
      }

      setRuns(nextRuns);
      setExactPass(exactProbability);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Experiment execution failed.",
      );
      setRuns([]);
      setExactPass(null);
    } finally {
      setIsRunning(false);
    }
  };

  const resetExperiment = () => {
    setRuns([]);
    setExactPass(null);
    setError(null);
    setBaseSeed(42);
    setSampleSize(10000);
    setRunCount(10);
  };

  const errors = runs.map((run) => run.maxError);
  const meanError =
    errors.length > 0
      ? errors.reduce((sum, value) => sum + value, 0) / errors.length
      : 0;
  const minError = errors.length > 0 ? Math.min(...errors) : 0;
  const maxError = errors.length > 0 ? Math.max(...errors) : 0;

  const averagePass =
    runs.length > 0
      ? runs.reduce((sum, run) => sum + run.passProbability, 0) / runs.length
      : 0;

  const chartData = runs.map((run) => ({
    run: `Run ${run.run}`,
    approximate: Number((run.passProbability * 100).toFixed(3)),
    exact: exactPass === null ? 0 : Number((exactPass * 100).toFixed(3)),
    error: Number((run.maxError * 100).toFixed(3)),
  }));

  const evidenceDescription =
    Object.entries(evidence)
      .map(([key, value]) => `${key}: ${value}`)
      .join(" · ") || "No observed evidence (prior probability)";

  return (
    <div className="section-wrap fade-in">
      <SectionHeader
        icon="🧪"
        title="Experiment Studio"
        subtitle="Evaluate the stability of Likelihood Weighting through repeated seeded experiments and statistical error analysis."
      />

      {/* Experiment configuration */}
      <GlassCard className="p-5 mb-6">
        <div className="flex items-center gap-2 mb-5">
          <FlaskConical size={18} style={{ color: "var(--brand-lavender)" }} />
          <h3
            className="text-sm font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Experiment Configuration
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              SAMPLE SIZE PER RUN
            </span>
            <select
              value={sampleSize}
              onChange={(event) =>
                setSampleSize(Number(event.target.value) as SampleSize)
              }
              className="rounded-xl px-3 py-3 text-sm outline-none"
              style={{
                background: "var(--control-bg)",
                border: "1px solid var(--glass-border)",
                color: "var(--text-primary)",
              }}
            >
              {VALID_SAMPLE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {formatNumber(size)} samples
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              NUMBER OF RUNS
            </span>
            <select
              value={runCount}
              onChange={(event) => setRunCount(Number(event.target.value))}
              className="rounded-xl px-3 py-3 text-sm outline-none"
              style={{
                background: "var(--control-bg)",
                border: "1px solid var(--glass-border)",
                color: "var(--text-primary)",
              }}
            >
              {[5, 10, 20, 30].map((count) => (
                <option key={count} value={count}>
                  {count} independent runs
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              BASE RANDOM SEED
            </span>
            <input
              type="number"
              min="0"
              max="2147483647"
              value={baseSeed}
              onChange={(event) =>
                setBaseSeed(Math.max(0, Number(event.target.value) || 0))
              }
              className="rounded-xl px-3 py-3 text-sm outline-none mono"
              style={{
                background: "var(--control-bg)",
                border: "1px solid var(--glass-border)",
                color: "var(--text-primary)",
              }}
            />
          </label>

          <div className="flex flex-col justify-end gap-2">
            <button
              type="button"
              onClick={runExperiment}
              disabled={isRunning}
              className="flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
                color: "white",
              }}
            >
              <Play size={15} fill="white" />
              {isRunning ? "Running..." : "Run Experiment"}
            </button>
            <button
              type="button"
              onClick={resetExperiment}
              className="flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs"
              style={{
                background: "var(--control-bg)",
                border: "1px solid var(--glass-border)",
                color: "var(--text-secondary)",
              }}
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>
        </div>

        <div
          className="mt-5 rounded-xl p-3"
          style={{
            background: "var(--control-bg)",
            border: "1px solid var(--glass-border)",
          }}
        >
          <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>
            CURRENT EVIDENCE
          </p>
          <p className="text-xs" style={{ color: "var(--text-primary)" }}>
            {evidenceDescription}
          </p>
          <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
            Each run uses a different seed, starting from {baseSeed}. The same
            configuration and seed sequence produce reproducible results.
          </p>
        </div>
      </GlassCard>

      {error && (
        <GlassCard className="p-4 mb-6" glow="fail">
          <p className="text-sm" style={{ color: "var(--color-fail)" }}>
            Experiment Error: {error}
          </p>
        </GlassCard>
      )}

      {/* Empty state */}
      {runs.length === 0 && !error && (
        <GlassCard className="p-10 text-center mb-6">
          <Activity
            size={34}
            className="mx-auto mb-3"
            style={{ color: "var(--brand-lavender)" }}
          />
          <h3
            className="text-base font-semibold mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            Ready to Run an Experiment?
          </h3>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Configure the sample size and number of runs, then execute the
            experiment to measure approximation variability.
          </p>
        </GlassCard>
      )}

      {/* Results */}
      {runs.length > 0 && (
        <>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3
                className="text-sm font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Experiment Results
              </h3>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                {runs.length} runs · {formatNumber(sampleSize)} samples per run
              </p>
            </div>
            <Badge label="Completed" variant="pass" />
          </div>

          {/* Summary metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
            <GlassCard className="p-4">
              <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>
                MEAN MAXIMUM ERROR
              </p>
              <p
                className="mono text-2xl font-bold"
                style={{ color: "var(--brand-lavender)" }}
              >
                {formatPercent(meanError)}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Average across runs
              </p>
            </GlassCard>

            <GlassCard className="p-4">
              <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>
                MINIMUM ERROR
              </p>
              <p
                className="mono text-2xl font-bold"
                style={{ color: "var(--color-pass)" }}
              >
                {formatPercent(minError)}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Best observed run
              </p>
            </GlassCard>

            <GlassCard className="p-4">
              <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>
                MAXIMUM ERROR
              </p>
              <p
                className="mono text-2xl font-bold"
                style={{ color: "var(--color-fail)" }}
              >
                {formatPercent(maxError)}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Worst observed run
              </p>
            </GlassCard>

            <GlassCard className="p-4">
              <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>
                MEAN APPROX. P(PASS)
              </p>
              <p
                className="mono text-2xl font-bold"
                style={{ color: "var(--color-pass)" }}
              >
                {formatPercent(averagePass, 2)}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                {exactPass === null
                  ? "Exact result unavailable"
                  : `Exact: ${formatPercent(exactPass, 2)}`}
              </p>
            </GlassCard>
          </div>

          {/* Run-to-run chart */}
          <GlassCard className="p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={17} style={{ color: "var(--brand-cyan)" }} />
              <h3
                className="text-xs font-semibold tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                RUN-TO-RUN PROBABILITY VARIATION
              </h3>
            </div>

            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid-color)"
                />
                <XAxis
                  dataKey="run"
                  tick={{ fill: "var(--chart-text-color)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "var(--chart-text-color)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `${value}%`}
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
                    name === "approximate" ? "Approximate P(Pass)" : "Exact P(Pass)",
                  ]}
                />
                <ReferenceLine
                  y={(exactPass ?? 0) * 100}
                  stroke="#A78BFA"
                  strokeDasharray="5 5"
                  label={{
                    value: "Exact",
                    fill: "#A78BFA",
                    fontSize: 10,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="approximate"
                  name="Approximate P(Pass)"
                  stroke="#36B8D4"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              The dashed reference line represents the exact posterior. Each
              plotted point represents one independent seeded run.
            </p>
          </GlassCard>

          {/* Error distribution chart */}
          <GlassCard className="p-5 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 size={17} style={{ color: "var(--brand-lavender)" }} />
              <h3
                className="text-xs font-semibold tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                MAXIMUM ABSOLUTE ERROR PER RUN
              </h3>
            </div>
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={chartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--chart-grid-color)"
                />
                <XAxis
                  dataKey="run"
                  tick={{ fill: "var(--chart-text-color)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "var(--chart-text-color)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--glass-border)",
                    borderRadius: 10,
                    color: "var(--text-primary)",
                    fontSize: 12,
                  }}
                  formatter={(value: number) => [`${value}%`, "Maximum error"]}
                />
                <Line
                  type="monotone"
                  dataKey="error"
                  name="Maximum error"
                  stroke="#A78BFA"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </GlassCard>

          {/* Detailed run table */}
          <GlassCard className="p-5 mb-6">
            <h3
              className="text-xs font-semibold tracking-wider mb-4"
              style={{ color: "var(--text-muted)" }}
            >
              INDIVIDUAL RUN DETAILS
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr style={{ color: "var(--text-muted)" }}>
                    <th className="py-3 pr-4">Run</th>
                    <th className="py-3 pr-4">Seed</th>
                    <th className="py-3 pr-4">P(Pass)</th>
                    <th className="py-3 pr-4">P(Fail)</th>
                    <th className="py-3 pr-4">Max Error</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => (
                    <tr
                      key={run.run}
                      style={{
                        borderTop: "1px solid var(--glass-border)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <td className="py-3 pr-4">{run.run}</td>
                      <td className="py-3 pr-4 mono">{run.seed}</td>
                      <td className="py-3 pr-4 mono">
                        {formatPercent(run.passProbability, 3)}
                      </td>
                      <td className="py-3 pr-4 mono">
                        {formatPercent(run.failProbability, 3)}
                      </td>
                      <td className="py-3 pr-4 mono">
                        {formatPercent(run.maxError)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          {/* Academic interpretation */}
          <GlassCard className="p-5">
            <h3
              className="text-sm font-semibold mb-2"
              style={{ color: "var(--brand-lavender)" }}
            >
              Statistical Interpretation
            </h3>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Each experiment applies Likelihood Weighting with a distinct
              random seed while keeping the model, evidence, and sample size
              fixed. The mean maximum absolute error summarizes the average
              discrepancy across runs; the minimum and maximum describe the
              observed range. Repeated runs help illustrate Monte Carlo
              variability. They do not establish real-world predictive
              accuracy or guarantee that every larger sample produces a
              smaller error.
            </p>
          </GlassCard>
        </>
      )}
    </div>
  );
}
