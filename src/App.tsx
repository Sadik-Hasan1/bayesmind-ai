
import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Brain, Sun, Moon } from "lucide-react";

import { Sidebar } from "./components/layout/Sidebar.tsx";
import { LandingPage } from "./components/sections/LandingPage.tsx";
import { AuroraBackground } from "./components/ui/AuroraBackground.tsx";
import { AIAssistant } from "./components/ui/AIAssistant.tsx";
import { useInference } from "./hooks/useInference.ts";

// Lazy-loaded dashboard sections
const OverviewSection = lazy(() =>
  import("./components/sections/OverviewSection.tsx").then((module) => ({
    default: module.OverviewSection,
  })),
);

const PredictionSection = lazy(() =>
  import("./components/sections/PredictionSection.tsx").then((module) => ({
    default: module.PredictionSection,
  })),
);

const NetworkSection = lazy(() =>
  import("./components/sections/NetworkSection.tsx").then((module) => ({
    default: module.NetworkSection,
  })),
);

const InferenceComparisonSection = lazy(() =>
  import("./components/sections/InferenceComparisonSection.tsx").then(
    (module) => ({
      default: module.InferenceComparisonSection,
    }),
  ),
);

const ExperimentStudioSection = lazy(() =>
  import("./components/sections/ExperimentStudioSection.tsx").then((module) => ({
    default: module.ExperimentStudioSection,
  })),
);

const AboutSection = lazy(() =>
  import("./components/sections/AboutSection.tsx").then((module) => ({
    default: module.AboutSection,
  })),
);

const EmpiricalPredictionSection = lazy(() =>
  import("./components/sections/EmpiricalPredictionSection.tsx").then(
    (module) => ({
      default: module.EmpiricalPredictionSection,
    }),
  ),
);

export type PageId =
  | "overview"
  | "prediction"
  | "empirical"
  | "network"
  | "comparison"
  | "experiment"
  | "about";

// Premium section loading indicator
function SectionLoading() {
  return (
    <div
      className="section-wrap min-h-[300px] flex items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <div
          className="w-9 h-9 rounded-full border-2 border-transparent animate-spin"
          style={{
            borderTopColor: "var(--brand-primary)",
            borderRightColor: "var(--brand-cyan)",
          }}
        />

        <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Loading dashboard section...
        </span>
      </div>
    </div>
  );
}

// Dashboard page transition settings
const pageTransition = {
  duration: 0.38,
  ease: [0.22, 1, 0.36, 1] as const,
};

export default function App() {
  const [activePage, setActivePage] = useState<PageId>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showLandingPage, setShowLandingPage] = useState(true);

  // Theme configuration
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      const savedTheme =
        typeof window !== "undefined"
          ? window.localStorage?.getItem("bayesmind-theme")
          : null;

      return savedTheme === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  // Apply and persist selected theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      if (typeof window !== "undefined") {
        window.localStorage?.setItem("bayesmind-theme", theme);
      }
    } catch {
      // Storage may be unavailable in test environments.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  };

  // Existing Bayesian inference engine
  const {
    inputs,
    setInputs,
    evidence,
    sampleSize,
    setSampleSize,
    seed,
    resampleWithNewSeed,
    result,
    runInference,
    passProb,
    failProb,
    outcome,
    sensitivity,
  } = useInference();

  // Context provided to the Gemini AI Assistant
  const aiContext = {
    currentInputs: inputs,
    evidence,
    exactInference: result.exact,
    approximateInference: result.approximate,
    comparison: result.comparison,
    passProbability: passProb,
    failProbability: failProb,
    predictedOutcome: outcome,
    sampleSize,
    randomSeed: seed,
    sensitivity,
  };

  // Landing Page
  if (showLandingPage) {
    return (
      <LandingPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onLaunchDemo={() => setShowLandingPage(false)}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row relative isolate">
      {/* Premium Animated Aurora Background */}
      <AuroraBackground />

      {/* Navigation Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onGoHome={() => {
          setActivePage("overview");
          setShowLandingPage(true);
        }}
      />

      {/* Mobile Header */}
      <header
        className="lg:hidden sticky top-0 z-20 flex items-center justify-between px-4 py-3 border-b backdrop-blur-xl"
        style={{
          background: "var(--header-bg)",
          borderColor: "var(--glass-border)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
            }}
          >
            <Brain size={16} color="white" />
          </div>

          <span
            className="heading font-bold text-sm"
            style={{ color: "var(--text-primary)" }}
          >
            BayesMind AI
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg"
            style={{
              background: "var(--control-bg)",
              border: "1px solid var(--glass-border)",
              color: "var(--text-primary)",
            }}
            aria-label={
              theme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="p-2 rounded-lg"
            style={{
              background: "var(--control-bg)",
              border: "1px solid var(--glass-border)",
              color: "var(--text-primary)",
            }}
            aria-label="Open navigation"
          >
            <Menu size={18} />
          </button>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="flex-1 min-w-0 relative z-10 lg:pl-[var(--sidebar-w)]">
        <Suspense fallback={<SectionLoading />}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activePage}
              className="w-full min-h-full"
              initial={{
                opacity: 0,
                y: 18,
                scale: 0.99,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: -10,
                scale: 0.995,
              }}
              transition={pageTransition}
            >
              {activePage === "overview" && (
                <OverviewSection
                  result={result}
                  inputs={inputs}
                  passProb={passProb}
                  failProb={failProb}
                  outcome={outcome}
                  onNavigate={setActivePage}
                />
              )}

              {activePage === "prediction" && (
                <PredictionSection
                  inputs={inputs}
                  setInputs={setInputs}
                  result={result}
                  passProb={passProb}
                  failProb={failProb}
                  outcome={outcome}
                  sensitivity={sensitivity}
                  onRun={runInference}
                />
              )}

              {activePage === "empirical" && <EmpiricalPredictionSection />}

              {activePage === "network" && (
                <NetworkSection inputs={inputs} result={result} />
              )}

              {activePage === "comparison" && (
                <InferenceComparisonSection
                  result={result}
                  sampleSize={sampleSize}
                  setSampleSize={setSampleSize}
                  seed={seed}
                  onResampleSeed={resampleWithNewSeed}
                  onRun={runInference}
                />
              )}

              {activePage === "experiment" && (
                <ExperimentStudioSection evidence={evidence} />
              )}

              {activePage === "about" && <AboutSection />}
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </main>

      {/* Gemini AI Assistant */}
      <AIAssistant context={aiContext} />
    </div>
  );
}
