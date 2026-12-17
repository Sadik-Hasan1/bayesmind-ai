# BayesMind AI — An Intelligent Bayesian Decision Support System

**Course Project — Experiment 9: Probabilistic Reasoning Using Bayesian Models**

BayesMind AI is an interactive web application demonstrating probabilistic reasoning, Bayesian Networks, Conditional Probability Tables (CPTs), Exact Inference (Enumeration), Approximate Inference (Likelihood Weighting), and uncertainty-aware decision making through a Student Performance Prediction Agent.

---

## Key Features

- **Pure TypeScript Inference Engine** (`src/engine/`) — decoupled from React, strictly typed, and independently unit-tested:
  - **CPT & DAG Validation** (`BayesianNetwork.ts`): validates probability bounds `[0, 1]`, row sums (`= 1.0 ± 1e-9`), parent references, and acyclicity via Kahn's topological sort.
  - **Exact Inference** (`ExactInference.ts`): implements `ENUMERATION-ASK` over all hidden assignments, including partial evidence marginalization and impossible-evidence fallback handling.
  - **Approximate Inference** (`ApproximateInference.ts`): implements topological `LIKELIHOOD-WEIGHTING` with a deterministic seeded Mulberry32 PRNG and configurable sample sizes (`1,000`, `5,000`, `10,000`, `50,000`).
  - **Comparison & Error Analysis** (`comparison.ts`): computes per-state absolute error $\varepsilon = |P_{\text{exact}} - P_{\text{approx}}|$ and multi-sample convergence series.
- **Midnight Aurora Dashboard** (`src/components/`):
  - **Overview**: live Pass/Fail probabilities, prediction status, active evidence, and model specifications.
  - **Prediction**: interactive controls (`High`, `Low`, `Unknown` for marginalization), posterior charts, inference explanation, and exact counterfactual factor sensitivity analysis.
  - **Bayesian Network**: interactive React Flow DAG visualization, highlighted 8-row CPT table, and modelling assumption notice.
  - **Inference Comparison**: side-by-side Exact vs. Likelihood Weighting metrics, sample size selector, seed switcher, bar chart, and sample-size convergence chart.
  - **About Project**: Experiment 9 objectives, mathematical model, explicit limitations, and academic references.

---

## Mathematical Model

### Network Structure

```
Attendance (A) ──────┐
Study Hours (S) ─────┼──► Performance (P: Pass / Fail)
Previous Grade (G) ──┘
```

### Joint Distribution Factorization

$$P(A, S, G, P) = P(A) \cdot P(S) \cdot P(G) \cdot P(P \mid A, S, G)$$

### Modelling Assumptions & Limitations

1. **Marginal Independence of Root Nodes**: `Attendance`, `StudyHours`, and `PreviousGrade` are modelled with no edges between them as an explicit academic simplification. In real-world educational data, these variables are typically correlated.
2. **Illustrative Parameters**: All prior and CPT probabilities in `src/engine/studentNetwork.ts` are illustrative parameters chosen for educational clarity, not learned from an empirical dataset.
3. **Model-Relative Exactness**: Exact inference returns mathematically exact posteriors *relative to the defined model*, not guaranteed real-world predictive accuracy.
4. **Binary Discretization**: Variables are discretized into two states each (`High`/`Low` or `Good`/`Poor`) to keep enumeration transparent.

---

## Tech Stack

- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS**
- **Recharts** (posterior & convergence visualizations)
- **React Flow** (interactive Bayesian Network DAG)
- **Lucide React** (icons)
- **Vitest** + **React Testing Library** (unit & integration tests)

---

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run unit and UI integration tests
npm test

# Type-check and build for production
npm run build
```

---

## Academic References

1. Russell, S., & Norvig, P. (2020). *Artificial Intelligence: A Modern Approach* (4th ed.). Pearson. ISBN: 978-0134610993. (Ch. 12–13: `ENUMERATION-ASK` and `LIKELIHOOD-WEIGHTING`).
2. Koller, D., & Friedman, N. (2009). *Probabilistic Graphical Models: Principles and Techniques*. MIT Press. ISBN: 978-0262013192. DOI: `10.7551/mitpress/8291.001.0001`.
3. Bishop, C. M. (2006). *Pattern Recognition and Machine Learning*. Springer. ISBN: 978-0387310732. (Ch. 8: Graphical Models).
4. Cortez, P., & Silva, A. M. G. (2008). *Student Performance Data Set*. UCI Machine Learning Repository. DOI: `10.24432/C5TG7T`.
5. Kuzilek, J., Hlosta, M., & Zdrahal, Z. (2017). Open University Learning Analytics dataset. *Scientific Data*, 4, Article 170171. DOI: `10.1038/sdata.2017.171`.
