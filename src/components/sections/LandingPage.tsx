import { useState } from "react";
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

interface LandingPageProps {
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onLaunchDemo: () => void;
}

export function LandingPage({
  theme,
  onToggleTheme,
  onLaunchDemo,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div
      className="min-h-screen"
      style={{
        background: "var(--bg-base)",
        color: "var(--text-primary)",
      }}
    >
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-xl"
        style={{
          background: "var(--header-bg)",
          borderColor: "var(--glass-border)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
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
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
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
            >
              {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            <button
              type="button"
              onClick={onLaunchDemo}
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "var(--brand-primary)" }}
            >
              Launch Demo <ArrowRight size={16} />
            </button>

            {/* Mobile Menu Button */}
            <button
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
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            className="md:hidden border-t px-4 py-4 flex flex-col gap-2"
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

            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                onLaunchDemo();
              }}
              className="mt-2 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold text-white"
              style={{ background: "var(--brand-primary)" }}
            >
              Launch Demo <ArrowRight size={17} />
            </button>
          </nav>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28 grid lg:grid-cols-2 gap-12 lg:gap-14 items-center">
          <div>
            <div
              className="inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs mb-7 border"
              style={{
                background: "var(--brand-primary-15)",
                borderColor: "var(--glass-border)",
                color: "var(--brand-lavender)",
              }}
            >
              <Sparkles size={14} />
              Probabilistic Intelligence Platform
            </div>

            <h1 className="heading text-4xl sm:text-6xl lg:text-7xl font-bold leading-tight">
              Think Beyond
              <span className="gradient-text block">Certainty.</span>
            </h1>

            <p
              className="mt-7 text-base sm:text-lg leading-8 max-w-xl"
              style={{ color: "var(--text-secondary)" }}
            >
              Explore the power of Bayesian reasoning. Understand uncertainty,
              analyze evidence, and discover probability-driven insights through
              an interactive decision support system.
            </p>

            <div className="flex flex-wrap gap-3 sm:gap-4 mt-9">
              <button
                type="button"
                onClick={onLaunchDemo}
                className="flex items-center gap-2 px-5 sm:px-6 py-3.5 rounded-xl font-semibold text-white glow-primary"
                style={{
                  background:
                    "linear-gradient(135deg, var(--brand-primary), #6542D9)",
                }}
              >
                Explore Live Demo
                <ArrowRight size={18} />
              </button>

              <a
                href="#how-it-works"
                className="px-5 sm:px-6 py-3.5 rounded-xl border font-medium"
                style={{
                  borderColor: "var(--glass-border)",
                  color: "var(--text-primary)",
                }}
              >
                Discover More
              </a>
            </div>

            <div
              className="mt-9 flex flex-wrap gap-4 sm:gap-5 text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              <span>✓ No account required</span>
              <span>✓ Interactive Bayesian model</span>
            </div>
          </div>

          {/* Network Preview */}
          <div
            className="glass rounded-3xl p-5 sm:p-8"
            style={{
              borderColor: "var(--glass-border)",
              boxShadow: "0 25px 80px rgba(118,87,246,0.12)",
            }}
          >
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
              ].map(([label, symbol]) => (
                <div
                  key={symbol}
                  className="rounded-xl p-3 sm:p-4 border"
                  style={{
                    background: "var(--control-bg)",
                    borderColor: "var(--glass-border)",
                  }}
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
                </div>
              ))}

              <div
                className="rounded-xl p-3 sm:p-4 border flex flex-col justify-center"
                style={{
                  background: "var(--brand-primary-15)",
                  borderColor: "var(--brand-primary)",
                }}
              >
                <div className="text-xs mb-2">Target Variable</div>
                <div className="heading text-xl sm:text-2xl font-bold gradient-text">
                  Pass / Fail
                </div>
              </div>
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
        </section>

        {/* Features */}
        <section
          id="features"
          className="py-16 sm:py-20 border-t"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <div className="gradient-text font-semibold text-sm">
                CORE CAPABILITIES
              </div>

              <h2 className="heading text-3xl sm:text-4xl font-bold mt-3">
                Intelligence Through Probability
              </h2>

              <p className="mt-4" style={{ color: "var(--text-secondary)" }}>
                Discover the key capabilities behind BayesMind AI.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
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
              ].map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="glass rounded-2xl p-6 glass-hover"
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                      style={{
                        background: "var(--brand-primary-15)",
                        color: "var(--brand-lavender)",
                      }}
                    >
                      <Icon size={23} />
                    </div>

                    <h3 className="heading font-semibold text-lg">
                      {feature.title}
                    </h3>

                    <p
                      className="text-sm leading-7 mt-3"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-20">
          <div className="max-w-5xl mx-auto px-4 text-center">
            <h2 className="heading text-3xl sm:text-4xl font-bold">
              How It Works
            </h2>

            <p className="mt-4" style={{ color: "var(--text-secondary)" }}>
              From observations to probabilistic conclusions.
            </p>

            <div className="grid sm:grid-cols-3 gap-6 mt-12">
              {[
                [
                  "01",
                  "Provide Evidence",
                  "Enter student performance factors.",
                ],
                [
                  "02",
                  "Run Inference",
                  "Apply Bayesian probability calculations.",
                ],
                [
                  "03",
                  "Explore Results",
                  "Analyze probabilities and uncertainty.",
                ],
              ].map(([number, title, description]) => (
                <div key={number} className="glass rounded-2xl p-6">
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
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section
          id="about"
          className="py-16 border-t"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <div className="max-w-4xl mx-auto px-4 text-center">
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

            <button
              type="button"
              onClick={onLaunchDemo}
              className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white"
              style={{ background: "var(--brand-primary)" }}
            >
              Launch Demo <ArrowRight size={17} />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className="border-t py-7 text-center text-xs px-4"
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
