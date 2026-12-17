import { BayesianNetwork } from "./BayesianNetwork.ts";
import type { BayesianNode } from "./types.ts";

export const EMPIRICAL_THRESHOLDS = {
  attendance: 90,
  studyHours: 2,
  previousSGPA: 2.68,
  currentCGPA: 3.25,
  trainingRecords: 1152,
} as const;

export const EMPIRICAL_VARIABLES = {
  ATTENDANCE: "Attendance",
  STUDY_HOURS: "StudyHours",
  PREVIOUS_SGPA: "PreviousSGPA",
  CGPA_CATEGORY: "CGPACategory",
} as const;

const nodes: BayesianNode[] = [
  {
    id: "Attendance",
    label: "Class Attendance",
    states: ["High", "Low"],
    parents: [],
    cpt: [{
      parentStates: {},
      probabilities: {
        High: 0.6519097222222222,
        Low: 0.3480902777777778,
      },
    }],
  },
  {
    id: "StudyHours",
    label: "Daily Study Hours",
    states: ["High", "Low"],
    parents: [],
    cpt: [{
      parentStates: {},
      probabilities: {
        High: 0.5998263888888889,
        Low: 0.4001736111111111,
      },
    }],
  },
  {
    id: "PreviousSGPA",
    label: "Previous SGPA",
    states: ["High", "Low"],
    parents: [],
    cpt: [{
      parentStates: {},
      probabilities: {
        High: 0.48350694444444445,
        Low: 0.5164930555555556,
      },
    }],
  },
  {
    id: "CGPACategory",
    label: "Current CGPA Category",
    states: ["Higher", "Lower"],
    parents: ["Attendance", "StudyHours", "PreviousSGPA"],
    cpt: [
      { parentStates: { Attendance: "Low", StudyHours: "Low", PreviousSGPA: "Low" }, probabilities: { Higher: 0.2682926829268293, Lower: 0.7317073170731707 } },
      { parentStates: { Attendance: "Low", StudyHours: "Low", PreviousSGPA: "High" }, probabilities: { Higher: 0.6794871794871795, Lower: 0.32051282051282054 } },
      { parentStates: { Attendance: "Low", StudyHours: "High", PreviousSGPA: "Low" }, probabilities: { Higher: 0.2, Lower: 0.8 } },
      { parentStates: { Attendance: "Low", StudyHours: "High", PreviousSGPA: "High" }, probabilities: { Higher: 0.5588235294117647, Lower: 0.4411764705882353 } },
      { parentStates: { Attendance: "High", StudyHours: "Low", PreviousSGPA: "Low" }, probabilities: { Higher: 0.30952380952380953, Lower: 0.6904761904761905 } },
      { parentStates: { Attendance: "High", StudyHours: "Low", PreviousSGPA: "High" }, probabilities: { Higher: 0.7676056338028169, Lower: 0.2323943661971831 } },
      { parentStates: { Attendance: "High", StudyHours: "High", PreviousSGPA: "Low" }, probabilities: { Higher: 0.3130841121495327, Lower: 0.6869158878504673 } },
      { parentStates: { Attendance: "High", StudyHours: "High", PreviousSGPA: "High" }, probabilities: { Higher: 0.7942238267148014, Lower: 0.20577617328519856 } },
    ],
  },
];

export const empiricalStudentNetwork = new BayesianNetwork(nodes);
