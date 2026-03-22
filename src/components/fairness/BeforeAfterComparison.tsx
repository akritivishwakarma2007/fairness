import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GroupBarChart from "./GroupBarChart";
import RiskGauge from "./RiskGauge";
import type { MitigationResult } from "@/types/api.types";

interface BeforeAfterComparisonProps {
  data: MitigationResult;
}

export default function BeforeAfterComparison({ data }: BeforeAfterComparisonProps) {
  return (
    <Tabs defaultValue="after" className="w-full">
      <TabsList className="mb-4">
        <TabsTrigger value="before">Before</TabsTrigger>
        <TabsTrigger value="after">After</TabsTrigger>
      </TabsList>
      <TabsContent value="before">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex justify-center">
            <div className="relative">
              <RiskGauge score={data.before.biasScore} riskLevel={data.before.riskLevel} size={150} />
            </div>
          </div>
          <GroupBarChart data={data.before.groupMetrics} title="Before Mitigation" />
        </div>
      </TabsContent>
      <TabsContent value="after">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex justify-center">
            <div className="relative">
              <RiskGauge score={data.after.biasScore} riskLevel={data.after.riskLevel} size={150} />
            </div>
          </div>
          <GroupBarChart data={data.after.groupMetrics} title="After Mitigation" />
        </div>
      </TabsContent>
    </Tabs>
  );
}
