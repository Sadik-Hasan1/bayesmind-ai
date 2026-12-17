import { useEffect } from "react";
import {
  Brain,
  Home,
  LayoutDashboard,
  FlaskConical,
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
  { id: "overview", icon: <LayoutDashboard size={17} />, label: "Overview" },
  { id: "prediction", icon: <FlaskConical size={17} />, label: "Prediction" },
  { id: "network", icon: <Network size={17} />, label: "Bayesian Network" },
  {
    id: "comparison",
    icon: <BarChart2 size={17} />,
    label: "Inference Comparison",
  },
  { id: "about", icon: <Info size={17} />, label: "About Project" },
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
  const handleSelect = (page: PageId) => {
    onNavigate(page);
    onCloseMobile();
  };

  const handleHome = () => {
    onGoHome();
    onCloseMobile();
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen flex flex-col z-40 transition-transform duration-300 ease-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          width: "var(--sidebar-w)",
          background: "var(--sidebar-bg)",
          borderRight: "1px solid var(--glass-border)",
          backdropFilter: "blur(20px)",
        }}
      >
        {/* Logo */}
        <div
          className="px-5 py-6 border-b flex items-center justify-between"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand-primary), var(--brand-cyan))",
                boxShadow: "0 4px 16px rgba(118, 87, 246, 0.35)",
              }}
            >
              <Brain size={18} color="white" />
            </div>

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

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg"
            style={{ color: "var(--text-secondary)" }}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        {/* Back to Landing Page */}
        <div className="px-3 pt-4">
          <button
            type="button"
            onClick={handleHome}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all"
            style={{
              background: "var(--brand-primary-15)",
              border: "1px solid var(--glass-border)",
              color: "var(--brand-lavender)",
            }}
          >
            <Home size={17} />
            Back to Home
          </button>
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
              <button
                type="button"
                key={item.id}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? "page" : undefined}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left text-sm font-medium transition-all duration-200"
                style={{
                  background: isActive
                    ? "var(--brand-primary-15)"
                    : "transparent",
                  color: isActive
                    ? "var(--text-primary)"
                    : "var(--text-secondary)",
                  border: isActive
                    ? "1px solid var(--brand-primary)"
                    : "1px solid transparent",
                }}
              >
                <span
                  style={{
                    color: isActive
                      ? "var(--brand-lavender)"
                      : "var(--text-muted)",
                  }}
                >
                  {item.icon}
                </span>

                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Theme Switch */}
        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
            className="w-full flex items-center justify-between px-3 py-3 rounded-xl transition-all"
            style={{
              background: "var(--control-bg)",
              border: "1px solid var(--neutral-border)",
              color: "var(--text-primary)",
            }}
          >
            <span className="flex items-center gap-3 text-sm font-medium">
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </span>

            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              {theme === "dark" ? "OFF" : "ON"}
            </span>
          </button>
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
            <span
              className="inline-block w-1.5 h-1.5 rounded-full"
              style={{ background: "var(--color-pass)" }}
            />
            Engine Connected
          </div>
        </div>
      </aside>
    </>
  );
}
