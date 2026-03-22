import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { RiskLevel } from "@/types/api.types";

interface RiskAlertBannerProps {
  riskLevel: RiskLevel;
  verdict: string;
}

const config: Record<RiskLevel, { icon: typeof AlertTriangle; bg: string; border: string; text: string }> = {
  high: { icon: AlertTriangle, bg: "bg-danger/10", border: "border-danger/30", text: "text-danger" },
  medium: { icon: Info, bg: "bg-warning/10", border: "border-warning/30", text: "text-warning" },
  low: { icon: CheckCircle2, bg: "bg-fair/10", border: "border-fair/30", text: "text-fair" },
};

export default function RiskAlertBanner({ riskLevel, verdict }: RiskAlertBannerProps) {
  const c = config[riskLevel];
  const Icon = c.icon;

  return (
    <div className={`flex items-start gap-3 rounded-lg border p-4 ${c.bg} ${c.border}`}>
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${c.text}`} />
      <p className="text-sm leading-relaxed text-foreground">{verdict}</p>
    </div>
  );
}
