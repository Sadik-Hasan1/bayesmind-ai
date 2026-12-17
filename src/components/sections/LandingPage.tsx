import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import {
  ArrowRight,
  Brain,
  BarChart2,
  Network,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";

import { AuroraBackground } from "../ui/AuroraBackground.tsx";

interface LandingPageProps {
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onLaunchDemo: () => void;
}

const revealVariants = {
  hidden: {
    opacity: 0,
    y: 26,
  },
  visible: (index = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.68,
      delay: index * 0.12,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

export function LandingPage({
  theme,
  onToggleTheme,
  onLaunchDemo,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const initialState = reduceMotion ? false : "hidden";
  const hoverEffect = reduceMotion ? undefined : { y: -7, scale: 1.015 };

  const features = [
    {
      icon: Brain,
      title: "Bayesian Reasoning",
      description:
        "Explore probability distributions and evidence-based inference.",
    },
    {
      icon: BarChart2,
      title: "Inference Analysis",
      description:
        "Compare exact inference with approximate likelihood weighting.",
    },
    {
      icon: Network,
      title: "Model Transparency",
      description:
        "Understand network dependencies, CPTs, and model assumptions.",
    },
  ];

  const steps = [
    ["01", "Provide Evidence", "Enter student performance factors."],
    ["02", "Run Inference", "Apply Bayesian probability calculations."],
    ["03", "Explore Results", "Analyze probabilities and uncertainty."],
  ];

  return (
    <div
      className="min-h-screen relative isolate"
      style={{
        background: "var(--bg-base)",
        color: "var(--text-primary)",
      }}
    >
      {/* Animated Aurora Environment */}
      <AuroraBackground />

      {/* Premium Navigation */}
      <motion.header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{
          background: "var(--header-bg)",
          borderColor: "var(--glass-border)",
        }}
        initial={reduceMotion ? false : { opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          {/* Brand */}
          <motion.div
            className="flex items-center gap-3"
            whileHover={reduceMotion ? undefined : { scale: 1.035 }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
                boxShadow: "0 4px 18px rgba(118,87,246,0.25)",
              }}
            >
              <Brain size={21} color="white" />
            </div>

            <div>
              <div className="heading font-bold">BayesMind AI</div>
              <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                Think Beyond Certainty.
              </div>
            </div>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm">
            {[
              ["Features", "#features"],
              ["How It Works", "#how-it-works"],
              ["About", "#about"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="transition-colors duration-200 hover:text-purple-400"
                style={{ color: "var(--text-secondary)" }}
              >
                {label}
              </a>
            ))}
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={onToggleTheme}
              className="p-2.5 rounded-xl border"
              style={{
                background: "var(--control-bg)",
                borderColor: "var(--glass-border)",
                color: "var(--text-primary)",
              }}
              aria-label={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              whileHover={
                reduceMotion ? undefined : { rotate: 12, scale: 1.08 }
              }
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}
            >
              {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </motion.button>

            <motion.button
              type="button"
              onClick={onLaunchDemo}
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-primary), #6542D9)",
                boxShadow: "0 4px 18px rgba(118,87,246,0.25)",
              }}
              whileHover={
                reduceMotion
                  ? undefined
                  : {
                      scale: 1.045,
                      boxShadow: "0 8px 28px rgba(118,87,246,0.4)",
                    }
              }
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
            >
              Launch Demo
              <ArrowRight size={16} />
            </motion.button>

            {/* Mobile Menu */}
            <motion.button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl border"
              style={{
                background: "var(--control-bg)",
                borderColor: "var(--glass-border)",
                color: "var(--text-primary)",
              }}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </motion.button>
          </div>
        </div>

        {/* Animated Mobile Navigation Drawer */}
        <AnimatePresence initial={false}>
          {mobileMenuOpen && (
            <motion.nav
              initial={reduceMotion ? false : { opacity: 0, height: 0, y: -8 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, height: 0, y: -8 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="md:hidden border-t px-4 py-4 flex flex-col gap-2 overflow-hidden"
              style={{ borderColor: "var(--glass-border)" }}
              aria-label="Mobile navigation"
            >
              {[
                ["Features", "#features"],
                ["How It Works", "#how-it-works"],
                ["About", "#about"],
              ].map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  onClick={closeMobileMenu}
                  className="px-4 py-3 rounded-xl text-sm font-medium"
                  style={{
                    background: "var(--control-bg)",
                    color: "var(--text-primary)",
                  }}
                >
                  {label}
                </a>
              ))}

              <motion.button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  onLaunchDemo();
                }}
                className="mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-white"
                style={{
                  background:
                    "linear-gradient(135deg, var(--brand-primary), #6542D9)",
                }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              >
                Launch Demo
                <ArrowRight size={17} />
              </motion.button>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28 grid lg:grid-cols-2 gap-12 lg:gap-14 items-center">
          {/* Hero Content */}
          <div>
            <motion.div
              className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs mb-7 border"
              style={{
                background: "var(--brand-primary-15)",
                borderColor: "var(--glass-border)",
                color: "var(--brand-lavender)",
              }}
              variants={revealVariants}
              initial={initialState}
              animate="visible"
              custom={0}
            >
              <Sparkles size={14} />
              Probabilistic Intelligence Platform
            </motion.div>

            <motion.h1
              className="heading text-4xl sm:text-6xl lg:text-7xl font-bold leading-tight"
              variants={revealVariants}
              initial={initialState}
              animate="visible"
              custom={1}
            >
              Think Beyond
              <span className="gradient-text block">Certainty.</span>
            </motion.h1>

            <motion.p
              className="mt-7 text-base sm:text-lg leading-8 max-w-xl"
              style={{ color: "var(--text-secondary)" }}
              variants={revealVariants}
              initial={initialState}
              animate="visible"
              custom={2}
            >
              Explore the power of Bayesian reasoning. Understand uncertainty,
              analyze evidence, and discover probability-driven insights through
              an interactive decision support system.
            </motion.p>

            {/* Hero Buttons */}
            <motion.div
              className="flex flex-wrap gap-3 sm:gap-4 mt-9"
              variants={revealVariants}
              initial={initialState}
              animate="visible"
              custom={3}
            >
              <motion.button
                type="button"
                onClick={onLaunchDemo}
                className="flex items-center gap-2 px-5 sm:px-6 py-3.5 rounded-xl font-semibold text-white glow-primary"
                style={{
                  background:
                    "linear-gradient(135deg, var(--brand-primary), #6542D9)",
                }}
                whileHover={reduceMotion ? undefined : { scale: 1.055, y: -3 }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
              >
                Explore Live Demo
                <ArrowRight size={18} />
              </motion.button>

              <motion.a
                href="#how-it-works"
                className="px-5 sm:px-6 py-3.5 rounded-xl border font-medium"
                style={{
                  borderColor: "var(--glass-border)",
                  color: "var(--text-primary)",
                  background: "var(--glass-bg)",
                }}
                whileHover={reduceMotion ? undefined : { scale: 1.035, y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              >
                Discover More
              </motion.a>
            </motion.div>

            <motion.div
              className="mt-9 flex flex-wrap gap-4 sm:gap-5 text-xs"
              style={{ color: "var(--text-muted)" }}
              variants={revealVariants}
              initial={initialState}
              animate="visible"
              custom={4}
            >
              <span>✓ No account required</span>
              <span>✓ Interactive Bayesian model</span>
            </motion.div>
          </div>

          {/* Animated Bayesian Network Preview */}
          <motion.div
            className="glass rounded-3xl p-5 sm:p-8 relative overflow-hidden"
            style={{
              borderColor: "var(--glass-border)",
              boxShadow: "0 25px 80px rgba(118,87,246,0.15)",
            }}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.92, y: 35 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: 0.9,
              delay: reduceMotion ? 0 : 0.42,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <motion.div
              className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-[90px] pointer-events-none"
              style={{
                background: "var(--brand-primary)",
                opacity: 0.13,
              }}
              animate={
                reduceMotion
                  ? undefined
                  : { scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }
              }
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            <div className="relative z-10">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <div className="heading font-semibold text-lg">
                    Bayesian Network
                  </div>

                  <p
                    className="text-xs mt-1"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Student Performance Model
                  </p>
                </div>

                <Network size={23} color="var(--brand-lavender)" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {[
                  ["Attendance", "A"],
                  ["Study Hours", "S"],
                  ["Previous Grade", "G"],
                ].map(([label, symbol], index) => (
                  <motion.div
                    key={symbol}
                    className="rounded-xl p-3 sm:p-4 border"
                    style={{
                      background: "var(--control-bg)",
                      borderColor: "var(--glass-border)",
                    }}
                    initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: reduceMotion ? 0 : 0.65 + index * 0.12,
                    }}
                    whileHover={
                      reduceMotion ? undefined : { y: -5, scale: 1.025 }
                    }
                  >
                    <div
                      className="text-xs mb-2"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {label}
                    </div>

                    <div className="heading text-2xl font-bold gradient-text">
                      {symbol}
                    </div>
                  </motion.div>
                ))}

                <motion.div
                  className="rounded-xl p-3 sm:p-4 border flex flex-col justify-center"
                  style={{
                    background: "var(--brand-primary-15)",
                    borderColor: "var(--brand-primary)",
                  }}
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: reduceMotion ? 0 : 1.01,
                  }}
                  whileHover={
                    reduceMotion ? undefined : { y: -5, scale: 1.025 }
                  }
                >
                  <div
                    className="text-xs mb-2"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Target Variable
                  </div>

                  <div className="heading text-xl sm:text-2xl font-bold gradient-text">
                    Pass / Fail
                  </div>
                </motion.div>
              </div>

              <div
                className="mt-6 pt-5 border-t text-xs flex items-center gap-2"
                style={{
                  borderColor: "var(--glass-border)",
                  color: "var(--text-secondary)",
                }}
              >
                <ShieldCheck size={16} color="var(--color-pass)" />
                Evidence-based probabilistic inference
              </div>
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="py-16 sm:py-20 border-t scroll-mt-24"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              className="text-center max-w-2xl mx-auto mb-12"
              variants={revealVariants}
              initial={initialState}
              whileInView={reduceMotion ? undefined : "visible"}
              viewport={{ once: true, amount: 0.3 }}
              custom={0}
            >
              <div className="gradient-text font-semibold text-sm">
                CORE CAPABILITIES
              </div>

              <h2 className="heading text-3xl sm:text-4xl font-bold mt-3">
                Intelligence Through Probability
              </h2>

              <p className="mt-4" style={{ color: "var(--text-secondary)" }}>
                Discover the key capabilities behind BayesMind AI.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map((feature, index) => {
                const Icon = feature.icon;

                return (
                  <motion.div
                    key={feature.title}
                    className="glass rounded-2xl p-6 glass-hover"
                    variants={revealVariants}
                    initial={initialState}
                    whileInView={reduceMotion ? undefined : "visible"}
                    viewport={{ once: true, amount: 0.2 }}
                    custom={index}
                    whileHover={hoverEffect}
                    whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                  >
                    <motion.div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                      style={{
                        background: "var(--brand-primary-15)",
                        color: "var(--brand-lavender)",
                      }}
                      whileHover={
                        reduceMotion ? undefined : { rotate: 8, scale: 1.08 }
                      }
                    >
                      <Icon size={23} />
                    </motion.div>

                    <h3 className="heading font-semibold text-lg">
                      {feature.title}
                    </h3>

                    <p
                      className="text-sm leading-7 mt-3"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {feature.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-20 scroll-mt-24">
          <div className="max-w-5xl mx-auto px-4 text-center">
            <motion.div
              variants={revealVariants}
              initial={initialState}
              whileInView={reduceMotion ? undefined : "visible"}
              viewport={{ once: true, amount: 0.3 }}
              custom={0}
            >
              <h2 className="heading text-3xl sm:text-4xl font-bold">
                How It Works
              </h2>

              <p className="mt-4" style={{ color: "var(--text-secondary)" }}>
                From observations to probabilistic conclusions.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-3 gap-6 mt-12">
              {steps.map(([number, title, description], index) => (
                <motion.div
                  key={number}
                  className="glass rounded-2xl p-6"
                  variants={revealVariants}
                  initial={initialState}
                  whileInView={reduceMotion ? undefined : "visible"}
                  viewport={{ once: true, amount: 0.2 }}
                  custom={index}
                  whileHover={hoverEffect}
                >
                  <div className="gradient-text heading text-3xl font-bold">
                    {number}
                  </div>

                  <h3 className="heading font-semibold mt-4">{title}</h3>

                  <p
                    className="text-sm mt-3 leading-6"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section
          id="about"
          className="py-16 border-t scroll-mt-24"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <motion.div
            className="max-w-4xl mx-auto px-4 text-center"
            variants={revealVariants}
            initial={initialState}
            whileInView={reduceMotion ? undefined : "visible"}
            viewport={{ once: true, amount: 0.3 }}
            custom={0}
          >
            <h2 className="heading text-3xl font-bold">
              Built Around Bayesian Thinking
            </h2>

            <p
              className="mt-5 leading-8"
              style={{ color: "var(--text-secondary)" }}
            >
              BayesMind AI is an academic project demonstrating probabilistic
              reasoning through Bayesian models. Its results depend on the
              defined network, assumptions, and illustrative CPT parameters. It
              is not a validated real-world student prediction system.
            </p>

            <motion.button
              type="button"
              onClick={onLaunchDemo}
              className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-primary), #6542D9)",
              }}
              whileHover={reduceMotion ? undefined : { scale: 1.05, y: -3 }}
              whileTap={reduceMotion ? undefined : { scale: 0.96 }}
            >
              Launch Demo
              <ArrowRight size={17} />
            </motion.button>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className="relative z-10 border-t py-7 text-center text-xs px-4"
        style={{
          borderColor: "var(--glass-border)",
          color: "var(--text-muted)",
        }}
      >
        © 2026 BayesMind AI · Experiment 9 · Think Beyond Certainty.
      </footer>
    </div>
  );
}
