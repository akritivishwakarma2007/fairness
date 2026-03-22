export type RiskLevel = "low" | "medium" | "high";

export interface ScanMeta {
  scanId: string;
  fileName: string;
  createdAt: string;
  status: "pending" | "processing" | "completed" | "failed";
  riskLevel?: RiskLevel;
  biasScore?: number;
}

export interface GroupMetric {
  group: string;
  count: number;
  positiveCount: number;
  selectionRate: number;
  disparateImpact: number;
  gap: number;
}

export interface FairnessMetric {
  name: string;
  value: number;
  threshold: number;
  passed: boolean;
  description: string;
}

export interface FairnessResult {
  scanId: string;
  fileName: string;
  totalRows: number;
  protectedAttribute: string;
  targetColumn: string;
  biasScore: number;
  riskLevel: RiskLevel;
  verdict: string;
  metrics: FairnessMetric[];
  groupMetrics: GroupMetric[];
  suggestions: string[];
}

export interface MitigationResult {
  method: string;
  before: {
    biasScore: number;
    riskLevel: RiskLevel;
    groupMetrics: GroupMetric[];
  };
  after: {
    biasScore: number;
    riskLevel: RiskLevel;
    groupMetrics: GroupMetric[];
  };
  downloadUrl?: string;
}

export interface UploadResponse {
  scanId: string;
}

export interface ScanStatusResponse {
  status: ScanMeta["status"];
  progress?: number;
}
