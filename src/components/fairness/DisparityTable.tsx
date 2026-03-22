import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { GroupMetric } from "@/types/api.types";

interface DisparityTableProps {
  data: GroupMetric[];
}

export default function DisparityTable({ data }: DisparityTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Group</TableHead>
            <TableHead className="text-right">Count</TableHead>
            <TableHead className="text-right">Rate</TableHead>
            <TableHead className="text-right">DI Ratio</TableHead>
            <TableHead className="text-right">Gap</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((g) => (
            <TableRow key={g.group}>
              <TableCell className="font-medium">{g.group}</TableCell>
              <TableCell className="text-right">{g.count.toLocaleString()}</TableCell>
              <TableCell className="text-right">{(g.selectionRate * 100).toFixed(1)}%</TableCell>
              <TableCell className="text-right">{g.disparateImpact.toFixed(2)}</TableCell>
              <TableCell className={`text-right font-medium ${g.gap < -0.05 ? "text-danger" : g.gap < 0 ? "text-warning" : "text-fair"}`}>
                {g.gap > 0 ? "+" : ""}{(g.gap * 100).toFixed(1)}%
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
