import { Link } from "react-router-dom";
import { PlusCircle, ArrowRight, FileSearch, Shield, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { listScans } from "@/lib/api";
import type { RiskLevel } from "@/types/api.types";

const riskBadge: Record<RiskLevel, string> = {
  low: "bg-fair/15 text-fair border-fair/30",
  medium: "bg-warning/15 text-warning border-warning/30",
  high: "bg-danger/15 text-danger border-danger/30",
};

export default function Dashboard() {
  const { data: scans = [], isLoading } = useQuery({
    queryKey: ["scans"],
    queryFn: listScans,
  });

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="mt-1 text-muted-foreground">Detect and understand bias in your data</p>
        </div>
        <Link to="/scan/new">
          <Button size="lg" className="gap-2">
            <PlusCircle className="h-5 w-5" /> New Scan
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Scans", value: scans.length, icon: FileSearch },
          { label: "Issues Found", value: scans.filter(s => s.riskLevel === 'high' || s.riskLevel === 'medium').length, icon: Shield },
          { label: "Avg. Bias Score", value: scans.length > 0 ? (scans.reduce((acc, s) => acc + (s.riskLevel ? (s.riskLevel === 'high' ? 80 : s.riskLevel === 'medium' ? 40 : 10) : 0), 0) / scans.length).toFixed(0) : "0", icon: TrendingUp },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="rounded-lg bg-primary/10 p-3">
                <s.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Scans */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Scans</CardTitle>
          <CardDescription>Your latest fairness analysis results</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading recent scans...</p>
          ) : scans.length === 0 ? (
            <p className="text-sm text-muted-foreground">No scans found. Create your first scan!</p>
          ) : (
            scans.map((scan) => (
            <Link
              key={scan.scanId}
              to={`/scan/${scan.scanId}`}
              className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileSearch className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{scan.fileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(scan.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {scan.status !== 'completed' ? (
                  <Badge variant="secondary">{scan.status}</Badge>
                ) : scan.riskLevel && (
                  <Badge variant="outline" className={riskBadge[scan.riskLevel as RiskLevel]}>
                    {scan.riskLevel} risk
                  </Badge>
                )}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
