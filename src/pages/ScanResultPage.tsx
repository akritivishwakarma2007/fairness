import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import RiskGauge from "@/components/fairness/RiskGauge";
import MetricCard from "@/components/fairness/MetricCard";
import GroupBarChart from "@/components/fairness/GroupBarChart";
import DisparityTable from "@/components/fairness/DisparityTable";
import RiskAlertBanner from "@/components/fairness/RiskAlertBanner";
import ReportDownloadButton from "@/components/fairness/ReportDownloadButton";
import { useQuery } from "@tanstack/react-query";
import { getScanResults } from "@/lib/api";

export default function ScanResultPage() {
  const { id } = useParams<{ id: string }>();
  const { data: result, isLoading } = useQuery({
    queryKey: ["scan", id],
    queryFn: () => getScanResults(id!),
    enabled: !!id,
  });

  if (isLoading) return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading scan analysis from database...</div>;
  if (!result) return <div className="p-8 text-center text-danger">Error loading scan data.</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{result.fileName}</h1>
            <p className="text-sm text-muted-foreground">
              {result.totalRows.toLocaleString()} rows · {result.protectedAttribute} → {result.targetColumn}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <ReportDownloadButton scanId={id || ""} />
          <Link to={`/scan/${id}/fix`}>
            <Button className="gap-2">
              <Wrench className="h-4 w-4" /> Fix & Compare
            </Button>
          </Link>
        </div>
      </div>

      {/* Alert */}
      <RiskAlertBanner riskLevel={result.riskLevel} verdict={result.verdict} />

      {/* Gauge + Chart */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Bias Risk Score</CardTitle></CardHeader>
          <CardContent className="flex justify-center">
            <div className="relative">
              <RiskGauge score={result.biasScore} riskLevel={result.riskLevel} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Selection Rate by Group</CardTitle></CardHeader>
          <CardContent>
            <GroupBarChart data={result.groupMetrics} />
          </CardContent>
        </Card>
      </div>

      {/* Metrics */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Fairness Metrics</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {result.metrics.map((m) => (
            <MetricCard key={m.name} {...m} />
          ))}
        </div>
      </div>

      {/* Disparity Table */}
      <Card>
        <CardHeader><CardTitle>Group Breakdown</CardTitle></CardHeader>
        <CardContent>
          <DisparityTable data={result.groupMetrics} />
        </CardContent>
      </Card>

      {/* Suggestions */}
      <Card>
        <CardHeader><CardTitle>Recommendations</CardTitle></CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {result.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
