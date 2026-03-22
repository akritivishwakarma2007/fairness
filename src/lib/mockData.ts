import type { FairnessResult, MitigationResult, ScanMeta } from "@/types/api.types";

export const mockRecentScans: ScanMeta[] = [
  {
    scanId: "scan-001",
    fileName: "loan_applications_2024.csv",
    createdAt: "2026-03-20T10:30:00Z",
    status: "completed",
    riskLevel: "high",
    biasScore: 78,
  },
  {
    scanId: "scan-002",
    fileName: "hiring_decisions_q1.csv",
    createdAt: "2026-03-18T14:15:00Z",
    status: "completed",
    riskLevel: "medium",
    biasScore: 45,
  },
  {
    scanId: "scan-003",
    fileName: "patient_treatment_log.xlsx",
    createdAt: "2026-03-15T09:00:00Z",
    status: "completed",
    riskLevel: "low",
    biasScore: 12,
  },
];

export const mockResult: FairnessResult = {
  scanId: "scan-001",
  fileName: "loan_applications_2024.csv",
  totalRows: 12480,
  protectedAttribute: "gender",
  targetColumn: "loan_approved",
  biasScore: 78,
  riskLevel: "high",
  verdict:
    "Significant gender-based disparity detected. Female applicants are approved at a 34% lower rate than male applicants, indicating potential systemic bias in the decision pipeline.",
  metrics: [
    { name: "Disparate Impact Ratio", value: 0.66, threshold: 0.8, passed: false, description: "Ratio of selection rates between groups. Below 0.8 = adverse impact." },
    { name: "Statistical Parity Diff", value: -0.18, threshold: 0.1, passed: false, description: "Difference in selection rates. Should be within ±0.1." },
    { name: "Equal Opportunity Diff", value: -0.12, threshold: 0.1, passed: false, description: "Difference in true positive rates between groups." },
    { name: "Predictive Parity", value: 0.92, threshold: 0.8, passed: true, description: "Ratio of positive predictive values between groups." },
  ],
  groupMetrics: [
    { group: "Male", count: 7200, positiveCount: 4320, selectionRate: 0.6, disparateImpact: 1.0, gap: 0 },
    { group: "Female", count: 5280, positiveCount: 2112, selectionRate: 0.4, disparateImpact: 0.66, gap: -0.2 },
  ],
  suggestions: [
    "Review approval criteria for gender-neutral language and requirements",
    "Apply threshold adjustment to equalize selection rates across groups",
    "Consider reweighting training samples to reduce historical bias",
    "Implement ongoing monitoring with automated fairness alerts",
  ],
};

export const mockMitigation: MitigationResult = {
  method: "threshold_adjustment",
  before: {
    biasScore: 78,
    riskLevel: "high",
    groupMetrics: mockResult.groupMetrics,
  },
  after: {
    biasScore: 18,
    riskLevel: "low",
    groupMetrics: [
      { group: "Male", count: 7200, positiveCount: 3960, selectionRate: 0.55, disparateImpact: 1.0, gap: 0 },
      { group: "Female", count: 5280, positiveCount: 2745, selectionRate: 0.52, disparateImpact: 0.945, gap: -0.03 },
    ],
  },
  downloadUrl: "#",
};
