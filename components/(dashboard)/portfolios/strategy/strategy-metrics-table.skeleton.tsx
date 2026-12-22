import { DataTableSkeleton } from "@/components/data-table.skeleton";

export function StrategyMetricsTableSkeleton() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <DataTableSkeleton rows={8} />
    </div>
  );
}
