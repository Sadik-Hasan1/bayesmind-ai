// NetworkSection.tsx — Interactive Bayesian Network DAG visualisation using ReactFlow
import { useMemo } from "react";
import ReactFlow, {
  Background,
  Controls,
  type Node,
  type Edge,
  type NodeProps,
  Handle,
  Position,
} from "reactflow";
import "reactflow/dist/style.css";
import { GlassCard } from "../ui/GlassCard.tsx";
import { SectionHeader } from "../ui/SectionHeader.tsx";
import {
  studentNetwork,
  STUDENT_VARIABLES,
  STUDENT_STATES,
} from "../../engine/index.ts";
import type {
  StudentInputs,
  InferenceState,
} from "../../hooks/useInference.ts";
import { fmtPct } from "../../utils/formatters.ts";

// ── Custom Node component ─────────────────────────────────────────────────────

interface NodeData {
  label: string;
  id: string;
  states: string[];
  priors?: Record<string, number>;
  isEvidence: boolean;
  evidenceValue?: string;
  posteriorPass?: number;
  posteriorFail?: number;
  isQueryNode?: boolean;
}

function BayesNode({ data }: NodeProps<NodeData>) {
  const isQuery = data.isQueryNode;
  const isEvidence = data.isEvidence;

  const borderColor = isQuery
    ? "rgba(118,87,246,0.65)"
    : isEvidence
      ? "rgba(54,184,212,0.55)"
      : "var(--neutral-border)";

  const bg = isQuery
    ? "var(--brand-primary-15)"
    : isEvidence
      ? "var(--brand-cyan-15)"
      : "var(--bg-card)";

  return (
    <>
      {!isQuery && (
        <Handle
          type="source"
          position={Position.Bottom}
          style={{
            background: "var(--brand-primary)",
            border: "none",
            width: 8,
            height: 8,
          }}
        />
      )}
      {isQuery && (
        <Handle
          type="target"
          position={Position.Top}
          style={{
            background: "var(--brand-cyan)",
            border: "none",
            width: 8,
            height: 8,
          }}
        />
      )}

      <div
        style={{
          background: bg,
          border: `1px solid ${borderColor}`,
          borderRadius: 14,
          padding: "12px 16px",
          minWidth: 165,
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          boxShadow: isQuery
            ? "0 0 24px rgba(118,87,246,0.18)"
            : "0 4px 16px rgba(0,0,0,0.14)",
        }}
      >
        {/* Node title */}
        <div
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 600,
            fontSize: 13,
            color: "var(--text-primary)",
            marginBottom: 6,
          }}
        >
          {data.label}
        </div>

        {/* Evidence badge */}
        {isEvidence && data.evidenceValue && (
          <div
            style={{
              display: "inline-block",
              background: "var(--brand-cyan-15)",
              border: "1px solid color-mix(in srgb, var(--brand-cyan) 35%, transparent)",
              borderRadius: 20,
              padding: "2px 9px",
              fontSize: 10,
              color: "var(--brand-cyan)",
              marginBottom: 6,
              fontFamily: "JetBrains Mono, monospace",
            }}
          >
            Observed: {data.evidenceValue}
          </div>
        )}

        {/* Prior probabilities (root nodes) */}
        {data.priors && (
          <div style={{ fontSize: 10, color: "var(--text-secondary)" }}>
            {Object.entries(data.priors).map(([s, p]) => {
              const isSelected = isEvidence && data.evidenceValue === s;
              return (
                <div
                  key={s}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 12,
                    color: isSelected
                      ? "var(--brand-cyan)"
                      : "var(--text-secondary)",
                    fontWeight: isSelected ? 600 : 400,
                  }}
                >
                  <span>Prior {s}</span>
                  <span
                    style={{
                      fontFamily: "JetBrains Mono, monospace",
                      color: isSelected
                        ? "var(--brand-cyan)"
                        : "var(--brand-lavender)",
                    }}
                  >
                    {(p * 100).toFixed(0)}%
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Query node posteriors */}
        {isQuery &&
        data.posteriorPass !== undefined &&
        data.posteriorFail !== undefined ? (
          <div style={{ fontSize: 11, marginTop: 4 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 14,
                color: "var(--color-pass)",
                fontWeight: 600,
              }}
            >
              <span>Pass</span>
              <span style={{ fontFamily: "JetBrains Mono, monospace" }}>
                {fmtPct(data.posteriorPass)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 14,
                color: "var(--color-fail)",
                fontWeight: 600,
              }}
            >
              <span>Fail</span>
              <span style={{ fontFamily: "JetBrains Mono, monospace" }}>
                {fmtPct(data.posteriorFail)}
              </span>
            </div>
          </div>
        ) : (
          isQuery && (
            <div style={{ fontSize: 10, color: "var(--text-muted)" }}>
              {data.states.join(" / ")}
            </div>
          )
        )}
      </div>
    </>
  );
}

const nodeTypes = { bayesNode: BayesNode };

// ── Main component ────────────────────────────────────────────────────────────

interface Props {
  inputs: StudentInputs;
  result: InferenceState;
}

export function NetworkSection({ inputs, result }: Props) {
  const hasResult = result.hasRun && result.exact !== null;
  const passProb = result.exact?.posterior["Pass"];
  const failProb = result.exact?.posterior["Fail"];

  const rfNodes: Node<NodeData>[] = useMemo(() => {
    const V = STUDENT_VARIABLES;
    const S = STUDENT_STATES;

    const getPrior = (varId: string) =>
      studentNetwork.getNode(varId).cpt[0]?.probabilities;

    return [
      {
        id: V.ATTENDANCE,
        type: "bayesNode",
        position: { x: 40, y: 40 },
        data: {
          label: "Attendance (A)",
          id: V.ATTENDANCE,
          states: studentNetwork.getStates(V.ATTENDANCE),
          priors: getPrior(V.ATTENDANCE),
          isEvidence: inputs.attendance !== "Unobserved",
          evidenceValue:
            inputs.attendance !== "Unobserved" ? inputs.attendance : undefined,
          isQueryNode: false,
        },
      },
      {
        id: V.STUDY_HOURS,
        type: "bayesNode",
        position: { x: 260, y: 40 },
        data: {
          label: "Study Hours (S)",
          id: V.STUDY_HOURS,
          states: studentNetwork.getStates(V.STUDY_HOURS),
          priors: getPrior(V.STUDY_HOURS),
          isEvidence: inputs.studyHours !== "Unobserved",
          evidenceValue:
            inputs.studyHours !== "Unobserved" ? inputs.studyHours : undefined,
          isQueryNode: false,
        },
      },
      {
        id: V.PREVIOUS_GRADE,
        type: "bayesNode",
        position: { x: 480, y: 40 },
        data: {
          label: "Previous Grade (G)",
          id: V.PREVIOUS_GRADE,
          states: studentNetwork.getStates(V.PREVIOUS_GRADE),
          priors: getPrior(V.PREVIOUS_GRADE),
          isEvidence: inputs.previousGrade !== "Unobserved",
          evidenceValue:
            inputs.previousGrade !== "Unobserved"
              ? inputs.previousGrade
              : undefined,
          isQueryNode: false,
        },
      },
      {
        id: V.PERFORMANCE,
        type: "bayesNode",
        position: { x: 258, y: 235 },
        data: {
          label: "Pass / Fail (P)",
          id: V.PERFORMANCE,
          states: [S.PERFORMANCE.PASS, S.PERFORMANCE.FAIL],
          isEvidence: false,
          isQueryNode: true,
          posteriorPass: hasResult ? passProb : undefined,
          posteriorFail: hasResult ? failProb : undefined,
        },
      },
    ];
  }, [inputs, hasResult, passProb, failProb]);

  const rfEdges: Edge[] = useMemo(
    () => [
      {
        id: "a-p",
        source: STUDENT_VARIABLES.ATTENDANCE,
        target: STUDENT_VARIABLES.PERFORMANCE,
        animated: hasResult,
        style: { stroke: "rgba(118,87,246,0.65)", strokeWidth: 2 },
      },
      {
        id: "s-p",
        source: STUDENT_VARIABLES.STUDY_HOURS,
        target: STUDENT_VARIABLES.PERFORMANCE,
        animated: hasResult,
        style: { stroke: "rgba(54,184,212,0.65)", strokeWidth: 2 },
      },
      {
        id: "g-p",
        source: STUDENT_VARIABLES.PREVIOUS_GRADE,
        target: STUDENT_VARIABLES.PERFORMANCE,
        animated: hasResult,
        style: { stroke: "rgba(167,139,250,0.65)", strokeWidth: 2 },
      },
    ],
    [hasResult],
  );

  return (
    <div className="section-wrap fade-in">
      <SectionHeader
        icon="🌐"
        title="Bayesian Network Structure"
        subtitle="Directed Acyclic Graph (DAG): P(A, S, G, P) = P(A) × P(S) × P(G) × P(P | A, S, G)"
      />

      {/* Network canvas */}
      <GlassCard className="mb-8 overflow-hidden" style={{ height: 390 }}>
        <ReactFlow
          nodes={rfNodes}
          edges={rfEdges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.28 }}
          panOnDrag
          zoomOnScroll={false}
          zoomOnPinch
          attributionPosition="bottom-right"
        >
          <Background color="rgba(118,87,246,0.06)" gap={28} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </GlassCard>

      {/* CPT table */}
      <SectionHeader
        icon="📋"
        title="Conditional Probability Table — P(Performance | A, S, G)"
        badge="Illustrative values"
        subtitle="All 8 combinations validated so P(Pass) + P(Fail) = 1.00. Matching active evidence rows are highlighted."
      />
      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid var(--glass-border)",
                  background: "var(--control-bg)",
                }}
              >
                {[
                  "Attendance",
                  "Study Hours",
                  "Previous Grade",
                  "P(Pass)",
                  "P(Fail)",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-medium tracking-wide"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {studentNetwork
                .getNode(STUDENT_VARIABLES.PERFORMANCE)
                .cpt.map((row, i) => {
                  const a = row.parentStates["Attendance"];
                  const s = row.parentStates["StudyHours"];
                  const g = row.parentStates["PreviousGrade"];

                  const matchesA =
                    inputs.attendance === "Unobserved" ||
                    a === inputs.attendance;
                  const matchesS =
                    inputs.studyHours === "Unobserved" ||
                    s === inputs.studyHours;
                  const matchesG =
                    inputs.previousGrade === "Unobserved" ||
                    g === inputs.previousGrade;

                  const isActive =
                    hasResult && matchesA && matchesS && matchesG;
                  const pPass = row.probabilities["Pass"] ?? 0;
                  const pFail = row.probabilities["Fail"] ?? 0;

                  return (
                    <tr
                      key={i}
                      style={{
                        borderBottom: "1px solid var(--neutral-border)",
                        background: isActive
                          ? "rgba(118,87,246,0.12)"
                          : "transparent",
                      }}
                    >
                      <td className="px-4 py-2.5">
                        <span
                          className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                          style={{
                            background:
                              a === "High"
                                ? "var(--color-pass-15)"
                                : "color-mix(in srgb, var(--color-warning) 14%, transparent)",
                            color:
                              a === "High"
                                ? "var(--color-pass)"
                                : "var(--color-warning)",
                          }}
                        >
                          {a}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                          style={{
                            background:
                              s === "High"
                                ? "var(--brand-cyan-15)"
                                : "var(--color-fail-15)",
                            color:
                              s === "High"
                                ? "var(--brand-cyan)"
                                : "var(--color-fail)",
                          }}
                        >
                          {s}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                          style={{
                            background:
                              g === "Good"
                                ? "var(--brand-primary-15)"
                                : "color-mix(in srgb, var(--color-warning) 14%, transparent)",
                            color:
                              g === "Good"
                                ? "var(--brand-lavender)"
                                : "var(--color-warning)",
                          }}
                        >
                          {g}
                        </span>
                      </td>
                      <td
                        className="px-4 py-2.5 mono text-sm font-medium"
                        style={{ color: "var(--color-pass)" }}
                      >
                        {(pPass * 100).toFixed(0)}%
                      </td>
                      <td
                        className="px-4 py-2.5 mono text-sm font-medium"
                        style={{ color: "var(--color-fail)" }}
                      >
                        {(pFail * 100).toFixed(0)}%
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Assumption note */}
      <div
        className="mt-4 px-4 py-3.5 rounded-xl text-xs leading-relaxed"
        style={{
          background: "rgba(240,166,75,0.08)",
          border: "1px solid rgba(240,166,75,0.22)",
          color: "var(--color-warning)",
        }}
      >
        <strong>Simplifying assumption:</strong> Attendance (A), Study Hours
        (S), and Previous Grade (G) are modelled as mutually marginally
        independent (no directed edges between them). In reality, these factors
        may correlate; this assumption keeps the model transparent and tractable
        for demonstrating exact vs. approximate inference.
      </div>
    </div>
  );
}
