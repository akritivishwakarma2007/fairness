import { CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MetricCardProps {
  name: string;
  value: number;
  threshold: number;
  passed: boolean;
  description: string;
}

export default function MetricCard({ name, value, threshold, passed, description }: MetricCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute inset-x-0 top-0 h-1 ${passed ? "bg-fair" : "bg-danger"}`} />
      <CardContent className="pt-5 pb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{name}</p>
            <p className="text-2xl font-bold text-foreground">
              {typeof value === "number" ? value.toFixed(2) : value}
            </p>
          </div>
          {passed ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-fair" />
          ) : (
            <XCircle className="h-5 w-5 shrink-0 text-danger" />
          )}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Threshold: {threshold} · {description}
        </p>
      </CardContent>
    </Card>
  );
}
