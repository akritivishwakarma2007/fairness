import type { RiskLevel } from "@/types/api.types";

interface RiskGaugeProps {
  score: number;
  riskLevel: RiskLevel;
  size?: number;
}

const riskConfig: Record<RiskLevel, { label: string; className: string }> = {
  low: { label: "Low Risk", className: "text-fair" },
  medium: { label: "Medium Risk", className: "text-warning" },
  high: { label: "High Risk", className: "text-danger" },
};

export default function RiskGauge({ score, riskLevel, size = 180 }: RiskGaugeProps) {
  const r = 45;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const config = riskConfig[riskLevel];

  const strokeColor =
    riskLevel === "low"
      ? "hsl(var(--fair))"
      : riskLevel === "medium"
        ? "hsl(var(--warning))"
        : "hsl(var(--danger))";

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90">
        <circle
          cx="50" cy="50" r={r}
          fill="none" stroke="hsl(var(--muted))" strokeWidth="8"
        />
        <circle
          cx="50" cy="50" r={r}
          fill="none" stroke={strokeColor} strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.2s ease-out", ["--gauge-offset" as string]: offset }}
        />
      </svg>
      <div className="absolute flex flex-col items-center" style={{ marginTop: size * 0.28 }}>
        <span className={`text-4xl font-bold ${config.className}`}>{score}</span>
        <span className="text-xs font-medium text-muted-foreground">/ 100</span>
      </div>
      <span className={`text-sm font-semibold ${config.className}`}>{config.label}</span>
    </div>
  );
}
