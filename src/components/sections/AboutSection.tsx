// AboutSection.tsx — Academic overview, mathematical formulation, assumptions & references
import { BookOpen, AlertTriangle, CheckCircle2, Sigma } from "lucide-react";
import { GlassCard } from "../ui/GlassCard.tsx";
import { Badge } from "../ui/Badge.tsx";
import { SectionHeader } from "../ui/SectionHeader.tsx";

const OBJECTIVES = [
  {
    num: "01",
    title: "Probability & Independence",
    desc: "Prior distributions over discrete binary states and marginal independence assumptions.",
  },
  {
    num: "02",
    title: "Bayes' Theorem",
    desc: "Updating belief over Pass/Fail given observed student evidence.",
  },
  {
    num: "03",
    title: "Bayesian Networks",
    desc: "Representing conditional dependencies cleanly in a Directed Acyclic Graph (DAG).",
  },
  {
    num: "04",
    title: "Conditional Probability Tables",
    desc: "Validated 8-row CPT specifying P(Performance | Attendance, StudyHours, PreviousGrade).",
  },
  {
    num: "05",
    title: "Exact Inference",
    desc: "Enumeration-Ask algorithm computing mathematically exact posteriors within the model.",
  },
  {
    num: "06",
    title: "Approximate Inference",
    desc: "Topological Likelihood Weighting with configurable Monte Carlo sample counts (1K–50K).",
  },
  {
    num: "07",
    title: "Uncertainty-Aware Decisions",
    desc: "Explicit confidence reporting, absolute error ε, and transparent model limitations.",
  },
];

const REFERENCES = [
  "Russell, S., & Norvig, P. (2020). Artificial Intelligence: A Modern Approach (4th ed.). Pearson. ISBN 978-0134610993 (Ch. 12–13: Enumeration-Ask & Likelihood-Weighting).",
  "Koller, D., & Friedman, N. (2009). Probabilistic Graphical Models: Principles and Techniques. MIT Press. ISBN 978-0262013192 · DOI: 10.7551/mitpress/8291.001.0001.",
  "Bishop, C. M. (2006). Pattern Recognition and Machine Learning. Springer. ISBN 978-0387310732 (Ch. 8: Graphical Models).",
  "Cortez, P., & Silva, A. M. G. (2008). Student Performance Data Set. UCI Machine Learning Repository. DOI: 10.24432/C5TG7T (pointer for future empirical CPT calibration).",
  "Kuzilek, J., Hlosta, M., & Zdrahal, Z. (2017). Open University Learning Analytics dataset (OULAD). Scientific Data, 4, 170171. DOI: 10.1038/sdata.2017.171.",
];

export function AboutSection() {
  return (
    <div className="section-wrap fade-in">
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <Badge label="Experiment 9" variant="primary" />
          <Badge label="Academic Documentation" variant="cyan" />
        </div>
        <SectionHeader
          title="About BayesMind AI"
          subtitle="Probabilistic Reasoning Using Bayesian Models — mathematical specification, assumptions, and limitations."
        />
      </div>

      {/* Mathematical Model */}
      <GlassCard className="p-6 mb-6" glow="primary">
        <div className="flex items-center gap-2 mb-3">
          <Sigma size={17} style={{ color: "var(--brand-lavender)" }} />
          <h3
            className="heading text-base font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Joint Probability Factorization
          </h3>
        </div>
        <div
          className="rounded-xl p-4 mono text-xs sm:text-sm overflow-x-auto mb-3"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--glass-border)",
            color: "var(--brand-lavender)",
          }}
        >
          P(A, S, G, P) = P(A) × P(S) × P(G) × P(P | A, S, G)
        </div>
        <p
          className="text-xs leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          Where <strong>A</strong> = Attendance (High/Low), <strong>S</strong> =
          Study Hours (High/Low), <strong>G</strong> = Previous Grade
          (Good/Poor), and <strong>P</strong> = Performance (Pass/Fail). Exact
          inference sums over hidden assignments consistent with observed
          evidence and normalizes; approximate inference draws N weighted
          samples in topological order using a seeded Mulberry32 PRNG.
        </p>
      </GlassCard>

      {/* Learning Objectives */}
      <div className="mb-6">
        <h3
          className="heading text-base font-semibold mb-3 flex items-center gap-2"
          style={{ color: "var(--text-primary)" }}
        >
          <CheckCircle2 size={17} style={{ color: "var(--color-pass)" }} />
          Course Objectives Demonstrated
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {OBJECTIVES.map((obj) => (
            <GlassCard key={obj.num} className="p-4">
              <div className="flex items-start gap-3">
                <span
                  className="mono text-xs font-semibold px-2 py-0.5 rounded-md flex-shrink-0"
                  style={{
                    background: "var(--brand-primary-15)",
                    color: "var(--brand-lavender)",
                  }}
                >
                  {obj.num}
                </span>
                <div>
                  <div
                    className="heading text-sm font-semibold mb-0.5"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {obj.title}
                  </div>
                  <div
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {obj.desc}
                  </div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Assumptions & Limitations */}
      <GlassCard className="p-6 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle size={17} style={{ color: "var(--color-warning)" }} />
          <h3
            className="heading text-base font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Explicit Modelling Assumptions & Limitations
          </h3>
        </div>
        <ul
          className="space-y-2 text-xs leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          <li>
            <strong style={{ color: "var(--text-primary)" }}>
              1. Mutual Independence of Root Nodes:
            </strong>{" "}
            Attendance, Study Hours, and Previous Grade are treated as
            marginally independent (no edges between them). In practice, these
            factors correlate; this is an explicit academic simplification.
          </li>
          <li>
            <strong style={{ color: "var(--text-primary)" }}>
              2. Illustrative CPT Parameters:
            </strong>{" "}
            All prior and conditional probabilities are illustrative parameters
            chosen for clarity and are not learned from an empirical student
            dataset.
          </li>
          <li>
            <strong style={{ color: "var(--text-primary)" }}>
              3. Model-Relative Exactness:
            </strong>{" "}
            Exact inference provides mathematically exact posteriors{" "}
            <em>within the defined model</em>, not guaranteed real-world
            predictive accuracy.
          </li>
          <li>
            <strong style={{ color: "var(--text-primary)" }}>
              4. Binary Discretization:
            </strong>{" "}
            Continuous metrics (attendance %, hours studied, GPA) are
            discretized into two states.
          </li>
        </ul>
      </GlassCard>

      {/* References */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen size={17} style={{ color: "var(--brand-cyan)" }} />
          <h3
            className="heading text-base font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Academic References
          </h3>
        </div>
        <ol
          className="space-y-2 list-decimal list-inside text-xs leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          {REFERENCES.map((ref, idx) => (
            <li key={idx}>{ref}</li>
          ))}
        </ol>
      </GlassCard>
    </div>
  );
}
