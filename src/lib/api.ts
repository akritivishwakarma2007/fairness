import type {
  FairnessResult,
  MitigationResult,
  ScanStatusResponse,
  UploadResponse,
  ScanSummary,
} from "@/types/api.types";

const API_BASE = "/api";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${res.statusText}`);
  return res.json();
}

export async function uploadScan(
  file: File,
  protectedAttribute: string,
  targetColumn: string
): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("protectedAttribute", protectedAttribute);
  form.append("targetColumn", targetColumn);

  const res = await fetch(`${API_BASE}/scan/upload`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Upload failed: ${res.statusText}`);
  return res.json();
}

export async function getScanStatus(scanId: string): Promise<ScanStatusResponse> {
  return request<ScanStatusResponse>(`/scan/${scanId}/status`);
}

export async function getScanResults(scanId: string): Promise<FairnessResult> {
  return request<FairnessResult>(`/scan/${scanId}/results`);
}

export async function requestMitigation(
  scanId: string,
  method: string
): Promise<MitigationResult> {
  return request<MitigationResult>(`/scan/${scanId}/mitigate`, {
    method: "POST",
    body: JSON.stringify({ method }),
  });
}

export async function listScans(): Promise<ScanSummary[]> {
  return request<ScanSummary[]>("/scans");
}
