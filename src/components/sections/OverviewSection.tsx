// OverviewSection.tsx — Dashboard overview with live stats from the Bayesian engine
import {
  Brain,
  TrendingUp,
  AlertCircle,
  BookOpen,
  Layers,
  Cpu,
  ArrowRight,
  GitBranch,
  Scale,
} from "lucide-react";
import { GlassCard } from "../ui/GlassCard.tsx";
import { Badge } from "../ui/Badge.tsx";
import { ProbabilityBar } from "../ui/ProbabilityBar.tsx";
import { SectionHeader } from "../ui/SectionHeader.tsx";
import { fmtPct, confidenceLabel } from "../../utils/formatters.ts";
import type {
  InferenceState,
  StudentInputs,
} from "../../hooks/useInference.ts";
import type { PageId } from "../../App.tsx";

interface Props {
  result: InferenceState;
  inputs: StudentInputs;
  passProb: number | null;
  failProb: number | null;
  outcome: "Pass" | "Fail" | null;
  onNavigate: (page: PageId) => void;
}

export function OverviewSection({
  result,
  inputs,
  passProb,
  failProb,
  outcome,
  onNavigate,
}: Props) {
  const hasResult = result.hasRun && result.exact !== null;

  return (
    <div className="section-wrap fade-in">
      {/* Welcome */}
      <div className="mb-10">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge label="Experiment 9" variant="primary" />
          <Badge label="Probabilistic Reasoning" variant="cyan" />
          <Badge label="Exact + Likelihood Weighting" variant="muted" />
        </div>
        <h1
          className="heading text-3xl sm:text-4xl font-bold mb-3"
          style={{ color: "var(--text-primary)" }}
        >
          BayesMind AI <span className="gradient-text">Decision Support</span>
        </h1>
        <p
          className="text-base max-w-2xl leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          An intelligent Bayesian inference system for student performance
          prediction. Computes exact posteriors via enumeration and approximate
          posteriors via likelihood weighting over a structured Bayesian
          Network.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {/* Pass probability */}
        <GlassCard glow={outcome === "Pass" ? "pass" : "none"} className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p
                className="text-xs font-medium mb-1 tracking-wide"
                style={{ color: "var(--text-muted)" }}
              >
                PASS PROBABILITY
              </p>
              <div className="heading text-3xl font-bold gradient-text-pass mono">
                {hasResult && passProb !== null ? fmtPct(passProb) : "—"}
              </div>
            </div>
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "var(--color-pass-15)" }}
            >
              <TrendingUp size={20} style={{ color: "var(--color-pass)" }} />
            </div>
          </div>
          {hasResult && passProb !== null ? (
            <ProbabilityBar
              label="Exact posterior P(Pass)"
              value={passProb}
              color="pass"
            />
          ) : (
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Calculating initial inference...
            </p>
          )}
        </GlassCard>

        {/* Fail probability */}
        <GlassCard glow={outcome === "Fail" ? "fail" : "none"} className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p
                className="text-xs font-medium mb-1 tracking-wide"
                style={{ color: "var(--text-muted)" }}
              >
                FAIL PROBABILITY
              </p>
              <div className="heading text-3xl font-bold gradient-text-fail mono">
                {hasResult && failProb !== null ? fmtPct(failProb) : "—"}
              </div>
            </div>
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "var(--color-fail-15)" }}
            >
              <AlertCircle size={20} style={{ color: "var(--color-fail)" }} />
            </div>
          </div>
          {hasResult && failProb !== null ? (
            <ProbabilityBar
              label="Exact posterior P(Fail)"
              value={failProb}
              color="fail"
            />
          ) : (
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Calculating initial inference...
            </p>
          )}
        </GlassCard>

        {/* Prediction status */}
        <GlassCard className="p-5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p
                className="text-xs font-medium mb-1 tracking-wide"
                style={{ color: "var(--text-muted)" }}
              >
                PREDICTION STATUS
              </p>
              {hasResult && outcome ? (
                <div
                  className={`heading text-2xl font-bold ${
                    outcome === "Pass"
                      ? "gradient-text-pass"
                      : "gradient-text-fail"
                  }`}
                >
                  {outcome === "Pass" ? "✓ Likely Pass" : "✗ At Risk (Fail)"}
                </div>
              ) : (
                <div
                  className="heading text-2xl font-bold"
                  style={{ color: "var(--text-muted)" }}
                >
                  —
                </div>
              )}
            </div>
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "var(--brand-primary-15)" }}
            >
              <Brain size={20} style={{ color: "var(--brand-lavender)" }} />
            </div>
          </div>
          {hasResult && passProb !== null && failProb !== null && outcome && (
            <div className="flex items-center justify-between text-xs mt-2">
              <span style={{ color: "var(--text-muted)" }}>
                Confidence:{" "}
                <strong style={{ color: "var(--text-secondary)" }}>
                  {confidenceLabel(outcome === "Pass" ? passProb : failProb)}
                </strong>
              </span>
              <button
                onClick={() => onNavigate("prediction")}
                className="inline-flex items-center gap-1 font-medium transition-opacity hover:opacity-80"
                style={{ color: "var(--brand-lavender)", cursor: "pointer" }}
              >
                Adjust Inputs <ArrowRight size={13} />
              </button>
            </div>
          )}
        </GlassCard>
      </div>

      {/* Current evidence & quick links */}
      {hasResult && (
        <GlassCard className="p-5 mb-8 fade-in">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p
                className="text-xs font-medium mb-2.5 tracking-wide"
                style={{ color: "var(--text-muted)" }}
              >
                ACTIVE STUDENT EVIDENCE
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "Attendance", value: inputs.attendance },
                  { label: "Study Hours", value: inputs.studyHours },
                  { label: "Previous Grade", value: inputs.previousGrade },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs"
                    style={{
                      background: "var(--control-bg)",
                      border: "1px solid var(--glass-border)",
                    }}
                  >
                    <span style={{ color: "var(--text-muted)" }}>{label}:</span>
                    <span
                      className="font-medium mono"
                      style={{
                        color:
                          value === "Unobserved"
                            ? "var(--color-warning)"
                            : "var(--text-primary)",
                      }}
                    >
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onNavigate("prediction")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white transition-transform hover:scale-[1.02]"
                style={{
                  background:
                    "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
                }}
              >
                Open Predictor <ArrowRight size={14} />
              </button>
              <button
                onClick={() => onNavigate("network")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors"
                style={{
                  background: "var(--control-bg)",
                  border: "1px solid var(--glass-border)",
                  color: "var(--text-secondary)",
                }}
              >
                <GitBranch size={14} /> View Graph
              </button>
              <button
                onClick={() => onNavigate("comparison")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-colors"
                style={{
                  background: "var(--control-bg)",
                  border: "1px solid var(--glass-border)",
                  color: "var(--text-secondary)",
                }}
              >
                <Scale size={14} /> Compare Inference
              </button>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Model info cards */}
      <SectionHeader
        icon="📐"
        title="Model Information"
        subtitle="Architecture and probabilistic specifications of the Student Performance network"
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: <Layers size={18} />,
            title: "Network Structure",
            value: "4 Nodes · 3 Directed Edges",
            detail:
              "Attendance, Study Hours, Previous Grade → Performance (DAG)",
          },
          {
            icon: <BookOpen size={18} />,
            title: "CPT Specification",
            value: "8 Joint Combinations",
            detail:
              "Validated CPT rows (Pass + Fail = 1.0) · Illustrative values",
          },
          {
            icon: <Cpu size={18} />,
            title: "Inference Engine",
            value: "Exact + Approximate",
            detail: "Enumeration-Ask & Likelihood Weighting (N = 1K–50K)",
          },
        ].map((card) => (
          <GlassCard key={card.title} hover className="p-5">
            <div
              className="flex items-center gap-2 mb-2"
              style={{ color: "var(--brand-lavender)" }}
            >
              {card.icon}
              <span
                className="text-xs font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                {card.title}
              </span>
            </div>
            <div
              className="heading text-base font-semibold mb-1"
              style={{ color: "var(--text-primary)" }}
            >
              {card.value}
            </div>
            <div
              className="text-xs leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              {card.detail}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
