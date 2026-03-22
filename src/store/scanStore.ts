import { create } from "zustand";
import type { FairnessResult, ScanMeta } from "@/types/api.types";

interface ScanState {
  currentScanId: string | null;
  recentScans: ScanMeta[];
  resultCache: Record<string, FairnessResult>;
  setCurrentScanId: (id: string | null) => void;
  addRecentScan: (scan: ScanMeta) => void;
  updateScanStatus: (scanId: string, status: ScanMeta["status"], riskLevel?: ScanMeta["riskLevel"], biasScore?: number) => void;
  cacheResult: (scanId: string, result: FairnessResult) => void;
}

export const useScanStore = create<ScanState>((set) => ({
  currentScanId: null,
  recentScans: [],
  resultCache: {},
  setCurrentScanId: (id) => set({ currentScanId: id }),
  addRecentScan: (scan) =>
    set((state) => ({
      recentScans: [scan, ...state.recentScans.filter((s) => s.scanId !== scan.scanId)].slice(0, 20),
    })),
  updateScanStatus: (scanId, status, riskLevel, biasScore) =>
    set((state) => ({
      recentScans: state.recentScans.map((s) =>
        s.scanId === scanId ? { ...s, status, ...(riskLevel && { riskLevel }), ...(biasScore !== undefined && { biasScore }) } : s
      ),
    })),
  cacheResult: (scanId, result) =>
    set((state) => ({
      resultCache: { ...state.resultCache, [scanId]: result },
    })),
}));
