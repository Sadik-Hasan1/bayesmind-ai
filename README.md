<div align="center">

# BayesMind AI

### Think Beyond Certainty.

**An Intelligent Bayesian Decision Support System**

An interactive platform for Bayesian Networks, probabilistic inference, and uncertainty-aware academic decision support.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Project-7C3AED?style=for-the-badge)](https://bayesmind-ai.netlify.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/Sadik-Hasan1/bayesmind-ai)

![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4.21-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.16-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-2.1.8-6E9F18?style=flat-square&logo=vitest&logoColor=white)

**Course Project · Experiment 9: Probabilistic Reasoning Using Bayesian Models**

</div>

---

## Overview

BayesMind AI is an interactive web application developed to demonstrate probabilistic reasoning through Bayesian Networks and uncertainty-aware decision support.

The project combines a custom TypeScript inference engine with an interactive dashboard and a separate empirical student performance prediction model.

It explores how probability distributions, conditional dependencies, evidence, and inference algorithms can be used to reason about uncertain outcomes.

**Explore the live application:**
https://bayesmind-ai.netlify.app/

## Key Features

### 1. Custom Bayesian Inference Engine

A pure TypeScript inference engine located in `src/engine/`, decoupled from the React interface.

- **Bayesian Network Validation** — validates probability bounds, CPT row sums, parent references, and directed acyclic graph structure.
- **Exact Inference** — implements Enumeration-Ask over hidden variable assignments.
- **Approximate Inference** — implements topological Likelihood Weighting with deterministic seeded random sampling.
- **Inference Comparison** — evaluates differences between exact and approximate posterior probabilities.
- **Convergence Analysis** — examines approximate inference behavior across different sample sizes.

### 2. Interactive Dashboard

The dashboard provides multiple sections for exploring the Bayesian model:

| Section | Functionality |
|---|---|
| Overview | Pass/Fail probabilities, prediction status, active evidence, and model specifications |
| Prediction | Evidence selection, posterior probability charts, inference explanations, and factor sensitivity analysis |
| Bayesian Network | Interactive network visualization and Conditional Probability Table |
| Inference Comparison | Exact vs. approximate inference, sample size selection, seed configuration, and convergence charts |
| Experiment Studio | Interactive experimentation with the Bayesian model |
| Empirical Prediction | Dataset-based academic performance prediction |
| About Project | Experiment objectives, mathematical model, assumptions, and references |

### 3. Exact Inference — Enumeration

The engine evaluates possible assignments of hidden variables to calculate posterior probabilities.

Key characteristics:

- Enumeration over hidden assignments.
- Evidence-aware posterior calculation.
- Partial evidence marginalization.
- Handling of impossible-evidence cases.
- Exact results relative to the defined Bayesian Network.

### 4. Approximate Inference — Likelihood Weighting

Likelihood Weighting estimates posterior probabilities through weighted sampling.

Key characteristics:

- Topological sampling.
- Evidence-based sample weighting.
- Deterministic seeded Mulberry32 pseudo-random number generation.
- Configurable sample sizes: 1,000, 5,000, 10,000, and 50,000.

### 5. Inference Comparison & Error Analysis

The comparison module examines the difference between exact and approximate inference.

It calculates per-state absolute error:

\[
\varepsilon = |P_{\text{exact}} - P_{\text{approx}}|
\]

It also generates multi-sample convergence data to help visualize how approximate estimates behave as the number of samples increases.

### 6. Empirical Student Performance Prediction

The project also includes a separate Bayesian model for estimating student CGPA categories from historical academic records.

**Input features:**
- Attendance
- Daily Study Hours
- Previous SGPA

**Prediction categories:**
- Higher CGPA: CGPA ≥ 3.25
- Lower CGPA: CGPA < 3.25

The classification threshold is defined for this project and is not an official academic grading boundary.

The empirical model uses conditional probability tables estimated from processed dataset records.

---

## Mathematical Model

### Illustrative Bayesian Network

The core educational model represents the relationship between three input variables and academic performance.

```text
Attendance (A) ──────┐
                     │
Study Hours (S) ─────┼──► Performance (P: Pass / Fail)
                     │
Previous Grade (G) ──┘
```

### Joint Probability Distribution

The joint distribution is factorized as:

\[
P(A,S,G,P) = P(A)P(S)P(G)P(P\mid A,S,G)
\]

The model assumes marginal independence among the three root variables:

- Attendance
- Study Hours
- Previous Grade

The performance variable depends on all three input variables.

### Modelling Assumptions & Limitations

1. **Marginal Independence of Root Nodes:** The root variables are modelled without edges between them as an academic simplification. Real-world educational variables may be correlated.

2. **Illustrative Parameters:** The priors and CPT probabilities in `src/engine/studentNetwork.ts` are illustrative parameters for the educational model. They are not learned from the empirical dataset.

3. **Model-Relative Exactness:** Exact inference produces mathematically exact posterior probabilities relative to the defined model, not guaranteed real-world predictive accuracy.

4. **Binary Discretization:** The illustrative model uses two states for each variable to keep enumeration understandable.

---

## Empirical Model Evaluation

The empirical prediction component uses the Students Academic Performance Evaluation Dataset.

**Dataset source:**
https://data.mendeley.com/datasets/dc3797vf3t/1

### Dataset Processing

| Item | Description |
|---|---|
| Complete records | 1,152 |
| Input features | Attendance, Daily Study Hours, Previous SGPA |
| Target | Higher CGPA / Lower CGPA |
| Threshold | 3.25 |
| Smoothing parameter | α = 1 |

Incomplete records were excluded during preprocessing.

### Recorded Experimental Results

| Evaluation | Accuracy | Brier Score |
|---|---:|---:|
| Held-out test split | 77.92% | 0.1687 |
| 5-fold stratified cross-validation | 73.61% | 0.1932 |

**Experimental configuration:**
- Training/test split: 80/20
- Random seed: 42
- Cross-validation: 5-fold stratified
- Laplace smoothing: α = 1

Accuracy measures classification performance. The Brier score evaluates probabilistic prediction quality; lower values indicate better probability estimates.

These results describe the experiments conducted on the available dataset. They do not guarantee performance on other student populations.

---

## System Architecture

The application separates the interface, inference engine, and empirical prediction functionality.

```mermaid
flowchart TD
    A[User Interface] --> B[React Dashboard]

    B --> C[Bayesian Network]
    B --> D[Prediction Interface]
    B --> E[Inference Comparison]
    B --> F[Empirical Prediction]

    C --> G[Network Structure and CPTs]

    D --> H[Exact Inference]
    D --> I[Likelihood Weighting]

    H --> J[Posterior Probabilities]
    I --> J

    J --> K[Comparison and Error Analysis]
    K --> L[Visualizations]

    F --> M[Processed Academic Dataset]
    M --> N[Conditional Probability Tables]
    N --> O[CGPA Category Prediction]
```

---

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React 18.3.1 |
| Language | TypeScript 5.6.3 |
| Build Tool | Vite 5.4.21 |
| Styling | Tailwind CSS 3.4.16 |
| Data Visualization | Recharts 2.13.3 |
| Network Visualization | React Flow 11.11.4 |
| Icons | Lucide React 0.468.0 |
| Animations | Motion 15.0.3 |
| Testing | Vitest 2.1.8 |
| UI Testing | React Testing Library 16.0.1 |
| Deployment | Netlify |
| Version Control | Git & GitHub |

---

## Project Structure

```text
bayesmind-ai/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── Sidebar.tsx
│   │   │
│   │   ├── sections/
│   │   │   ├── AboutSection.tsx
│   │   │   ├── EmpiricalPredictionSection.tsx
│   │   │   ├── ExperimentStudioSection.tsx
│   │   │   ├── InferenceComparisonSection.tsx
│   │   │   ├── LandingPage.tsx
│   │   │   ├── NetworkSection.tsx
│   │   │   ├── OverviewSection.tsx
│   │   │   └── PredictionSection.tsx
│   │   │
│   │   └── ui/
│   │       ├── AuroraBackground.tsx
│   │       ├── Badge.tsx
│   │       ├── GlassCard.tsx
│   │       ├── ProbabilityBar.tsx
│   │       └── SectionHeader.tsx
│   │
│   ├── engine/
│   │   ├── ApproximateInference.ts
│   │   ├── BayesianNetwork.ts
│   │   ├── comparison.ts
│   │   ├── empiricalStudentNetwork.ts
│   │   ├── ExactInference.ts
│   │   ├── index.ts
│   │   ├── studentNetwork.ts
│   │   └── types.ts
│   │
│   └── App.tsx
│
├── tests/
│   ├── ExactInference.test.ts
│   ├── ApproximateInference.test.ts
│   ├── Dashboard.test.tsx
│   └── EmpiricalNetwork.test.ts
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sadik-Hasan1/bayesmind-ai.git
```

### 2. Navigate to the Project

```bash
cd bayesmind-ai
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in the terminal.

### 5. Run Tests

```bash
npm test
```

### 6. Build for Production

```bash
npm run build
```

The production build is generated in the `dist/` directory.

---

## Testing & Verification

The project uses Vitest and React Testing Library.

The latest recorded local validation:

| Check | Result |
|---|---|
| Test files | 4 passed |
| Total tests | 82 passed |
| TypeScript build check | Passed |
| Vite production build | Passed |

These results reflect the validation run during this project session.

---

## Limitations

- The illustrative Bayesian Network uses simplified independence assumptions.
- Its probability parameters are educational values rather than empirically learned values.
- The empirical model depends on the quality and coverage of the available dataset.
- The dataset represents a limited student population and may not generalize to other institutions.
- The 3.25 classification threshold is project-defined.
- Study Hours provides limited additional predictive value in the evaluated dataset.
- The model identifies statistical associations, not causal relationships.
- Student-independent validation was not possible because unique student identifiers were unavailable.

## Future Improvements

- Expand the dataset with records from multiple institutions.
- Explore alternative Bayesian Network structures.
- Improve feature selection and probability calibration.
- Evaluate generalization on independent student populations.
- Add more inference algorithms.
- Improve model interpretability and prediction explanations.
- Extend automated testing and model evaluation.

---

## Academic References

1. Russell, S., & Norvig, P. (2020). *Artificial Intelligence: A Modern Approach* (4th ed.). Pearson. Chapters 12–13.

2. Koller, D., & Friedman, N. (2009). *Probabilistic Graphical Models: Principles and Techniques.* MIT Press.

3. Bishop, C. M. (2006). *Pattern Recognition and Machine Learning.* Springer.

4. *Students Academic Performance Evaluation Dataset.* Mendeley Data.
   https://data.mendeley.com/datasets/dc3797vf3t/1

---

## Project Information

| Field | Details |
|---|---|
| Project | BayesMind AI |
| Course | Artificial Intelligence Lab |
| Experiment | 9 — Probabilistic Reasoning Using Bayesian Models |
| Project Type | Academic Course Project |
| Deployment | Netlify |
| Repository | [GitHub](https://github.com/Sadik-Hasan1/bayesmind-ai) |
| Live Demo | [bayesmind-ai.netlify.app](https://bayesmind-ai.netlify.app/) |

---

<div align="center">

**BayesMind AI**

*Think Beyond Certainty.*

Built as an exploration of probabilistic reasoning and intelligent decision support.

[Live Demo](https://bayesmind-ai.netlify.app/) · [GitHub Repository](https://github.com/Sadik-Hasan1/bayesmind-ai)

</div>
