import { DataTableSkeleton } from "@/components/data-table.skeleton";

export function StrategyMetricsTableSkeleton() {
  return (
    <div className="flex h-auto flex-col md:h-[calc(100dvh-237px)]">
      <DataTableSkeleton rows={8} />
    </div>
  );
}
