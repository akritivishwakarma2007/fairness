import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { GroupMetric } from "@/types/api.types";

interface GroupBarChartProps {
  data: GroupMetric[];
  title?: string;
}

const COLORS = [
  "hsl(160, 84%, 39%)",
  "hsl(347, 77%, 50%)",
  "hsl(38, 92%, 50%)",
  "hsl(217, 91%, 60%)",
  "hsl(280, 67%, 60%)",
];

export default function GroupBarChart({ data, title }: GroupBarChartProps) {
  const chartData = data.map((d) => ({
    name: d.group,
    rate: +(d.selectionRate * 100).toFixed(1),
  }));

  return (
    <div>
      {title && <h3 className="mb-3 text-sm font-semibold text-foreground">{title}</h3>}
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -10 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} className="fill-muted-foreground" />
          <YAxis unit="%" tick={{ fontSize: 12 }} className="fill-muted-foreground" />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "var(--radius)",
              fontSize: 13,
            }}
            formatter={(v: number) => [`${v}%`, "Selection Rate"]}
          />
          <Bar dataKey="rate" radius={[4, 4, 0, 0]} maxBarSize={56}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
