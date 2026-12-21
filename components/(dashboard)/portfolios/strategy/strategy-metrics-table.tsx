"use client";

import { useDataTable } from "@/lib/hooks/use-data-table";
import type { Strategy } from "@/lib/types/strategy";

import { strategyMetricsColumns } from "@/components/(dashboard)/portfolios/strategy/strategy-metrics-table-columns";
import { DataTable } from "@/components/data-table";
import { Tabs, TabsContent } from "@/components/ui/tabs";

type StrategyMetricsTableProps = {
  strategy: Strategy;
};

export function StrategyMetricsTable({ strategy }: StrategyMetricsTableProps) {
  const table = useDataTable({
    data: strategy.strategyMetrics,
    columns: strategyMetricsColumns,
    getRowId: (row) => row.id.toString(),
    initialSorting: [{ id: "weight", desc: true }],
    visibilityKey: "strategy-metrics",
    pageSize: strategy.strategyMetrics.length,
  });

  return (
    <Tabs defaultValue="outline" className="h-full w-full">
      <div className="flex h-auto flex-col md:h-[calc(100dvh-237px)]">
        <TabsContent
          value="outline"
          className="flex h-full min-h-0 flex-col gap-4"
        >
          <DataTable
            data={strategy.strategyMetrics}
            table={table}
            columns={strategyMetricsColumns}
            skipPagination
          />
        </TabsContent>
      </div>
    </Tabs>
  );
}
