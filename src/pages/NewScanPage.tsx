import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { useNavigate } from "react-router-dom";
import { Upload, FileSpreadsheet, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useScanStore } from "@/store/scanStore";

const PROTECTED_ATTRS = ["gender", "age_group", "race", "caste", "religion", "region", "disability", "marital_status"];
const TARGET_COLS = ["loan_approved", "hired", "promoted", "treatment_given", "claim_approved", "admitted"];

export default function NewScanPage() {
  const navigate = useNavigate();
  const addRecentScan = useScanStore((s) => s.addRecentScan);
  const [file, setFile] = useState<File | null>(null);
  const [protectedAttr, setProtectedAttr] = useState("");
  const [targetCol, setTargetCol] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted.length) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
  });

  const handleSubmit = async () => {
    if (!file || !protectedAttr || !targetCol) return;
    setSubmitting(true);

    // Mock — in production would call uploadScan(file, protectedAttr, targetCol)
    const scanId = "scan-001";
    addRecentScan({
      scanId,
      fileName: file.name,
      createdAt: new Date().toISOString(),
      status: "completed",
      riskLevel: "high",
      biasScore: 78,
    });

    setTimeout(() => navigate(`/scan/${scanId}`), 800);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">New Fairness Scan</h1>
        <p className="mt-1 text-muted-foreground">Upload your dataset to detect potential bias</p>
      </div>

      {/* Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. Upload Dataset</CardTitle>
          <CardDescription>CSV or Excel file with historical decisions</CardDescription>
        </CardHeader>
        <CardContent>
          {!file ? (
            <div
              {...getRootProps()}
              className={`flex cursor-pointer flex-col items-center gap-3 rounded-lg border-2 border-dashed p-10 text-center transition-colors
                ${isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50"}`}
            >
              <input {...getInputProps()} />
              <Upload className="h-10 w-10 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Drop your file here or click to browse</p>
                <p className="mt-1 text-sm text-muted-foreground">CSV, XLS, XLSX — up to 50 MB</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm font-medium text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setFile(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Column selection */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">2. Configure Analysis</CardTitle>
          <CardDescription>Select the columns to analyze</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Protected Attribute</label>
            <Select value={protectedAttr} onValueChange={setProtectedAttr}>
              <SelectTrigger><SelectValue placeholder="Select attribute" /></SelectTrigger>
              <SelectContent>
                {PROTECTED_ATTRS.map((a) => (
                  <SelectItem key={a} value={a}>{a.replace(/_/g, " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Target / Decision Column</label>
            <Select value={targetCol} onValueChange={setTargetCol}>
              <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
              <SelectContent>
                {TARGET_COLS.map((c) => (
                  <SelectItem key={c} value={c}>{c.replace(/_/g, " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end">
        <Button
          size="lg"
          className="gap-2"
          disabled={!file || !protectedAttr || !targetCol || submitting}
          onClick={handleSubmit}
        >
          {submitting ? "Analyzing…" : "Run Fairness Scan"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
