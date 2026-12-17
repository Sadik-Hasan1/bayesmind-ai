import { describe, it, expect } from "vitest";
import { empiricalStudentNetwork, EMPIRICAL_THRESHOLDS } from "../src/engine/empiricalStudentNetwork.ts";
import { exactInference } from "../src/engine/ExactInference.ts";

const EPSILON = 1e-10;

const expectedRows = [
  { Attendance: "Low", StudyHours: "Low", PreviousSGPA: "Low", higher: 33 / 123 },
  { Attendance: "Low", StudyHours: "Low", PreviousSGPA: "High", higher: 53 / 78 },
  { Attendance: "Low", StudyHours: "High", PreviousSGPA: "Low", higher: 28 / 140 },
  { Attendance: "Low", StudyHours: "High", PreviousSGPA: "High", higher: 38 / 68 },
  { Attendance: "High", StudyHours: "Low", PreviousSGPA: "Low", higher: 39 / 126 },
  { Attendance: "High", StudyHours: "Low", PreviousSGPA: "High", higher: 109 / 142 },
  { Attendance: "High", StudyHours: "High", PreviousSGPA: "Low", higher: 67 / 214 },
  { Attendance: "High", StudyHours: "High", PreviousSGPA: "High", higher: 220 / 277 },
] as const;

describe("Empirical Student Bayesian Network", () => {
  it("constructs a valid network with four nodes", () => {
    expect(empiricalStudentNetwork.getVariableIds()).toHaveLength(4);
  });

  it("uses the expected empirical thresholds", () => {
    expect(EMPIRICAL_THRESHOLDS).toMatchObject({
      attendance: 90,
      studyHours: 2,
      previousSGPA: 2.68,
      currentCGPA: 3.25,
      trainingRecords: 1152,
    });
  });

  it("has valid root priors that sum to one", () => {
    for (const id of ["Attendance", "StudyHours", "PreviousSGPA"]) {
      const node = empiricalStudentNetwork.getNode(id);
      const probabilities = node.cpt[0].probabilities;
      const sum = Object.values(probabilities).reduce((a, b) => a + b, 0);
      expect(Math.abs(sum - 1)).toBeLessThan(EPSILON);
    }
  });

  it("has exactly eight CPT rows for the CGPA category", () => {
    expect(empiricalStudentNetwork.getNode("CGPACategory").cpt).toHaveLength(8);
  });

  it("has normalized probabilities in every CPT row", () => {
    const node = empiricalStudentNetwork.getNode("CGPACategory");

    for (const row of node.cpt) {
      const sum = row.probabilities.Higher + row.probabilities.Lower;
      expect(Math.abs(sum - 1)).toBeLessThan(EPSILON);
      expect(row.probabilities.Higher).toBeGreaterThanOrEqual(0);
      expect(row.probabilities.Higher).toBeLessThanOrEqual(1);
      expect(row.probabilities.Lower).toBeGreaterThanOrEqual(0);
      expect(row.probabilities.Lower).toBeLessThanOrEqual(1);
    }
  });

  it.each(expectedRows)(
    "returns the Laplace-smoothed probability for $Attendance / $StudyHours / $PreviousSGPA",
    ({ Attendance, StudyHours, PreviousSGPA, higher }) => {
      const result = exactInference(empiricalStudentNetwork, "CGPACategory", {
        Attendance,
        StudyHours,
        PreviousSGPA,
      });

      expect(Math.abs(result.posterior.Higher - higher)).toBeLessThan(EPSILON);
      expect(Math.abs(result.posterior.Lower - (1 - higher))).toBeLessThan(EPSILON);
    },
  );

  it("uses the expected root prior frequencies", () => {
    const expected = {
      Attendance: { High: 751 / 1152, Low: 401 / 1152 },
      StudyHours: { High: 691 / 1152, Low: 461 / 1152 },
      PreviousSGPA: { High: 557 / 1152, Low: 595 / 1152 },
    };

    for (const [id, states] of Object.entries(expected)) {
      const actual = empiricalStudentNetwork.getNode(id).cpt[0].probabilities;

      expect(Math.abs(actual.High - states.High)).toBeLessThan(EPSILON);
      expect(Math.abs(actual.Low - states.Low)).toBeLessThan(EPSILON);
    }
  });
});
