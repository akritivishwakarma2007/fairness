import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReportDownloadButtonProps {
  scanId: string;
}

export default function ReportDownloadButton({ scanId }: ReportDownloadButtonProps) {
  const handleDownload = () => {
    // In production, would call API to generate PDF
    alert(`PDF report for scan ${scanId} would download here.`);
  };

  return (
    <Button onClick={handleDownload} variant="outline" className="gap-2">
      <Download className="h-4 w-4" />
      Export PDF Report
    </Button>
  );
}
