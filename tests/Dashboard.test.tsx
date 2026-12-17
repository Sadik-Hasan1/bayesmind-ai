/**
 * Dashboard.test.tsx
 * Comprehensive UI & engine integration tests for BayesMind AI.
 * Covers LandingPage, theme toggle, Overview, all 8 CPT combinations,
 * partial/prior evidence, Bayesian Network, Inference Comparison, About Project,
 * mobile navigation, and runtime console error checks.
 */

import { describe, it, expect, beforeAll, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "../src/App.tsx";

// ResizeObserver mock for Recharts and ReactFlow in jsdom
beforeAll(() => {
  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

// Render Landing Page and enter the Dashboard.
async function renderDashboard() {
  render(<App />);

  fireEvent.click(screen.getByRole("button", { name: "Explore Live Demo" }));

  // Wait until the lazy-loaded Overview section appears.
  await screen.findByText("PASS PROBABILITY");
}

describe("BayesMind AI Dashboard — UI & Engine Integration", () => {
  it("renders LandingPage, toggles dark/light theme, opens mobile menu, and launches/returns from demo", async () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: /Think Beyond/i }),
    ).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe("dark");

    // Theme toggle on LandingPage
    fireEvent.click(
      screen.getByRole("button", { name: "Switch to light theme" }),
    );
    expect(document.documentElement.dataset.theme).toBe("light");

    fireEvent.click(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    );
    expect(document.documentElement.dataset.theme).toBe("dark");

    // Mobile menu toggle on LandingPage
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(
      screen.getByRole("navigation", { name: "Mobile navigation" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));

    // Launch Demo -> Overview
    fireEvent.click(screen.getByRole("button", { name: "Explore Live Demo" }));
    await screen.findByText("PASS PROBABILITY");

    // Back to Home -> LandingPage
    fireEvent.click(screen.getByRole("button", { name: "Back to Home" }));
    expect(
      screen.getByRole("heading", { name: /Think Beyond/i }),
    ).toBeInTheDocument();
  });

  it("renders Overview with live engine probabilities and navigation shortcuts", async () => {
    await renderDashboard();

    expect(screen.getByText("PASS PROBABILITY")).toBeInTheDocument();
    expect(screen.getByText("FAIL PROBABILITY")).toBeInTheDocument();
    expect(screen.getAllByText("90.0%").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("10.0%").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Likely Pass/i)).toBeInTheDocument();

    // Quick action shortcut from Overview to Prediction
    fireEvent.click(screen.getByRole("button", { name: /Open Predictor/i }));
    await screen.findByText("Student Performance Predictor");
  });

  it("verifies all 8 CPT input combinations and prior query in Prediction", async () => {
    await renderDashboard();
    fireEvent.click(screen.getByRole("button", { name: "Prediction" }));
    await screen.findByText("Student Performance Predictor");

    const attendanceGroup = screen.getByRole("group", { name: "Attendance" });
    const studyGroup = screen.getByRole("group", { name: "Study Hours" });
    const gradeGroup = screen.getByRole("group", {
      name: "Previous Academic Performance",
    });

    const clickInGroup = (group: HTMLElement, labelRegex: RegExp) => {
      const buttons = Array.from(group.querySelectorAll("button"));
      const target = buttons.find((b) => labelRegex.test(b.textContent ?? ""));
      expect(target).toBeDefined();
      fireEvent.click(target!);
    };

    const cases: Array<{
      a: RegExp;
      s: RegExp;
      g: RegExp;
      pass: string;
      fail: string;
      badge: string;
    }> = [
      { a: /^High/, s: /^High/, g: /^High \(Good\)/, pass: "90.0%", fail: "10.0%", badge: "✓ Pass" },
      { a: /^High/, s: /^High/, g: /^Low \(Poor\)/,  pass: "65.0%", fail: "35.0%", badge: "✓ Pass" },
      { a: /^High/, s: /^Low/,  g: /^High \(Good\)/, pass: "55.0%", fail: "45.0%", badge: "✓ Pass" },
      { a: /^High/, s: /^Low/,  g: /^Low \(Poor\)/,  pass: "30.0%", fail: "70.0%", badge: "✗ Fail" },
      { a: /^Low/,  s: /^High/, g: /^High \(Good\)/, pass: "45.0%", fail: "55.0%", badge: "✗ Fail" },
      { a: /^Low/,  s: /^High/, g: /^Low \(Poor\)/,  pass: "25.0%", fail: "75.0%", badge: "✗ Fail" },
      { a: /^Low/,  s: /^Low/,  g: /^High \(Good\)/, pass: "20.0%", fail: "80.0%", badge: "✗ Fail" },
      { a: /^Low/,  s: /^Low/,  g: /^Low \(Poor\)/,  pass: "5.0%",  fail: "95.0%", badge: "✗ Fail" },
    ];

    for (const c of cases) {
      clickInGroup(attendanceGroup, c.a);
      clickInGroup(studyGroup, c.s);
      clickInGroup(gradeGroup, c.g);

      expect(screen.getAllByText(c.pass).length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(c.fail).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(c.badge)).toBeInTheDocument();
    }

    // All Unobserved -> prior P(Pass)=50.3%, P(Fail)=49.7%
    clickInGroup(attendanceGroup, /^Unknown/);
    clickInGroup(studyGroup, /^Unknown/);
    clickInGroup(gradeGroup, /^Unknown/);

    expect(screen.getAllByText("50.3%").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("49.7%").length).toBeGreaterThanOrEqual(1);
  });

  it("supports partial evidence through Exact Enumeration", async () => {
    await renderDashboard();

    fireEvent.click(screen.getByRole("button", { name: "Prediction" }));
    await screen.findByText("Student Performance Predictor");

    const unknownButtons = screen.getAllByRole("button", {
      name: /Unknown/i,
    });

    fireEvent.click(unknownButtons[1]!);
    fireEvent.click(unknownButtons[2]!);

    expect(screen.getAllByText("65.5%").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("34.5%").length).toBeGreaterThanOrEqual(1);
  });

  it("navigates to Bayesian Network and displays the CPT and independence assumption", async () => {
    await renderDashboard();

    fireEvent.click(screen.getByRole("button", { name: "Bayesian Network" }));
    await screen.findByText("Bayesian Network Structure");

    expect(
      screen.getByText(/Conditional Probability Table/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Simplifying assumption:/i)).toBeInTheDocument();
  });

  it("navigates to Inference Comparison, switches sample size, and supports New Seed", async () => {
    await renderDashboard();

    fireEvent.click(
      screen.getByRole("button", { name: "Inference Comparison" }),
    );
    await screen.findByRole("heading", { name: "Inference Comparison" });

    expect(screen.getByText("N = 10,000")).toBeInTheDocument();
    expect(screen.getByText(/Seed = 42/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "50,000" }));
    expect(screen.getByText("N = 50,000")).toBeInTheDocument();
    expect(screen.getByText(/ABSOLUTE ERROR/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /New Seed \(42\)/i }));
    expect(screen.queryByText(/Seed = 42$/i)).not.toBeInTheDocument();
  });

  it("navigates to About Project and displays academic information without console errors", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await renderDashboard();
    fireEvent.click(screen.getByRole("button", { name: "About Project" }));
    await screen.findByText("About BayesMind AI");

    expect(
      screen.getByText("Course Objectives Demonstrated"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Explicit Modelling Assumptions & Limitations"),
    ).toBeInTheDocument();
    expect(screen.getByText("Academic References")).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();

    errorSpy.mockRestore();
  });
});
