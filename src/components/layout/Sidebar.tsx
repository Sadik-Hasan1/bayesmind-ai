import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import {
  Brain,
  Home,
  LayoutDashboard,
  FlaskConical,
  GraduationCap,
  Activity,
  Network,
  BarChart2,
  Info,
  X,
  Sun,
  Moon,
} from "lucide-react";

import type { PageId } from "../../App.tsx";

interface Props {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onGoHome: () => void;
}

const NAV_ITEMS: {
  id: PageId;
  icon: React.ReactNode;
  label: string;
}[] = [
  {
    id: "overview",
    icon: <LayoutDashboard size={17} />,
    label: "Overview",
  },
  {
    id: "prediction",
    icon: <FlaskConical size={17} />,
    label: "Prediction",
  },
  {
    id: "empirical",
    icon: <GraduationCap size={17} />,
    label: "Empirical CGPA Model",
  },
  {
    id: "network",
    icon: <Network size={17} />,
    label: "Bayesian Network",
  },
  {
    id: "comparison",
    icon: <BarChart2 size={17} />,
    label: "Inference Comparison",
  },
  {
    id: "experiment",
    icon: <Activity size={17} />,
    label: "Experiment Studio",
  },
  {
    id: "about",
    icon: <Info size={17} />,
    label: "About Project",
  },
];

export function Sidebar({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  theme,
  onToggleTheme,
  onGoHome,
}: Props) {
  const reduceMotion = useReducedMotion();

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    onCloseMobile();
  };

  const handleHome = () => {
    onGoHome();
    onCloseMobile();
  };

  // Close mobile navigation using Escape
  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Animated Mobile Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22 }}
            onClick={onCloseMobile}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 h-screen flex flex-col z-40
          transition-transform duration-300 ease-out
          lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
        style={{
          width: "var(--sidebar-w)",
          background: "var(--sidebar-bg)",
          borderRight: "1px solid var(--glass-border)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
        }}
      >
        {/* Logo */}
        <motion.div
          className="px-5 py-6 border-b flex items-center justify-between"
          style={{ borderColor: "var(--glass-border)" }}
          initial={false}
          animate={reduceMotion ? {} : { opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <motion.div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
                boxShadow: "0 4px 18px rgba(118,87,246,0.35)",
              }}
              whileHover={reduceMotion ? undefined : { rotate: 8, scale: 1.08 }}
            >
              <Brain size={18} color="white" />
            </motion.div>

            <div>
              <div
                className="heading font-bold text-sm leading-tight"
                style={{ color: "var(--text-primary)" }}
              >
                BayesMind AI
              </div>

              <div
                className="text-xs leading-tight"
                style={{ color: "var(--text-muted)" }}
              >
                Decision Support
              </div>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg"
            style={{ color: "var(--text-secondary)" }}
            aria-label="Close navigation"
            whileHover={reduceMotion ? undefined : { rotate: 90 }}
            whileTap={reduceMotion ? undefined : { scale: 0.9 }}
          >
            <X size={18} />
          </motion.button>
        </motion.div>

        {/* Back to Home */}
        <div className="px-3 pt-4">
          <motion.button
            type="button"
            onClick={handleHome}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium border"
            style={{
              background: "var(--brand-primary-15)",
              borderColor: "var(--glass-border)",
              color: "var(--brand-lavender)",
            }}
            whileHover={reduceMotion ? undefined : { x: 3, scale: 1.01 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          >
            <Home size={17} />
            Back to Home
          </motion.button>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 px-3 py-4 space-y-1 overflow-y-auto"
          aria-label="Main navigation"
        >
          <div
            className="text-xs font-medium mb-3 px-2 tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            NAVIGATION
          </div>

          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;

            return (
              <motion.button
                type="button"
                key={item.id}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? "page" : undefined}
                className="relative isolate overflow-hidden w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-sm font-medium"
                style={{
                  color: isActive
                    ? "var(--text-primary)"
                    : "var(--text-secondary)",
                }}
                whileHover={
                  reduceMotion
                    ? undefined
                    : {
                        x: 3,
                        transition: { duration: 0.18 },
                      }
                }
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              >
                {/* Shared Active Navigation Indicator */}
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-indicator"
                    className="absolute inset-0 rounded-xl pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(110deg, var(--brand-primary-15), rgba(118,87,246,0.04))",
                      border: "1px solid rgba(118,87,246,0.4)",
                      boxShadow: "inset 0 0 20px rgba(118,87,246,0.08)",
                      zIndex: -1,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 30,
                    }}
                  />
                )}

                <motion.span
                  className="relative z-10 flex items-center"
                  animate={
                    reduceMotion
                      ? undefined
                      : {
                          color: isActive
                            ? "var(--brand-lavender)"
                            : "var(--text-muted)",
                        }
                  }
                >
                  {item.icon}
                </motion.span>

                <span className="relative z-10">{item.label}</span>

                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-dot"
                    className="relative z-10 ml-auto w-1.5 h-1.5 rounded-full"
                    style={{
                      background: "var(--brand-cyan)",
                      boxShadow: "0 0 10px var(--brand-cyan)",
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 30,
                    }}
                  />
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Theme Switch */}
        <div className="px-4 pb-4">
          <motion.button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
            className="w-full flex items-center justify-between px-3 py-3 rounded-xl border"
            style={{
              background: "var(--control-bg)",
              borderColor: "var(--neutral-border)",
              color: "var(--text-primary)",
            }}
            whileHover={reduceMotion ? undefined : { y: -2 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          >
            <span className="flex items-center gap-3 text-sm font-medium">
              <motion.span
                animate={
                  reduceMotion
                    ? undefined
                    : { rotate: theme === "dark" ? 0 : 180 }
                }
                transition={{ duration: 0.3 }}
              >
                {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              </motion.span>

              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </span>

            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {theme === "dark" ? "OFF" : "ON"}
            </span>
          </motion.button>
        </div>

        {/* Footer */}
        <div
          className="px-5 py-4 border-t"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <div className="text-xs" style={{ color: "var(--text-muted)" }}>
            Experiment 9 · Bayesian Models
          </div>

          <div
            className="text-xs mt-1 mono flex items-center gap-1.5"
            style={{ color: "var(--brand-lavender)" }}
          >
            <motion.span
              className="inline-block w-1.5 h-1.5 rounded-full"
              style={{ background: "var(--color-pass)" }}
              animate={
                reduceMotion
                  ? undefined
                  : { opacity: [1, 0.45, 1], scale: [1, 1.25, 1] }
              }
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            Engine Connected
          </div>
        </div>
      </aside>
    </>
  );
}
