import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import BeforeAfterComparison from "@/components/fairness/BeforeAfterComparison";
import { useQuery } from "@tanstack/react-query";
import { requestMitigation } from "@/lib/api";

export default function FixComparePage() {
  const { id } = useParams<{ id: string }>();
  
  const { data: mitigation, isLoading } = useQuery({
    queryKey: ["mitigation", id, "threshold"],
    queryFn: () => requestMitigation(id!, "threshold"),
    enabled: !!id,
    staleTime: Infinity,
  });

  if (isLoading) return <div className="p-8 text-center text-muted-foreground animate-pulse">Running Fairlearn threshold adjustments...</div>;
  if (!mitigation) return <div className="p-8 text-center text-danger">Failed to calculate mitigation.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to={`/scan/${id}`}>
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Fix & Compare</h1>
          <p className="text-sm text-muted-foreground">
            Mitigation method: <span className="font-medium text-foreground">{mitigation.method.replace(/_/g, " ")}</span>
          </p>
        </div>
      </div>

      {/* Score change summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Before Score", value: mitigation.before.biasScore, risk: mitigation.before.riskLevel },
          { label: "After Score", value: mitigation.after.biasScore, risk: mitigation.after.riskLevel },
          { label: "Reduction", value: `${mitigation.before.biasScore - mitigation.after.biasScore} pts`, risk: "low" as const },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-6 text-center">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className={`text-3xl font-bold ${s.risk === "low" ? "text-fair" : s.risk === "medium" ? "text-warning" : "text-danger"}`}>
                {s.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Before / After */}
      <Card>
        <CardHeader>
          <CardTitle>Comparison</CardTitle>
          <CardDescription>Toggle between before and after mitigation</CardDescription>
        </CardHeader>
        <CardContent>
          <BeforeAfterComparison data={mitigation} />
        </CardContent>
      </Card>

      {/* Download */}
      <div className="flex justify-end">
        {mitigation.downloadUrl && (
          <a href={`http://localhost:8000${mitigation.downloadUrl}`} download>
            <Button size="lg" className="gap-2">
              <Download className="h-4 w-4" /> Download Fixed Dataset
            </Button>
          </a>
        )}
      </div>
    </div>
  );
}
