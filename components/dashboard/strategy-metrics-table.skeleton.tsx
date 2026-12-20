import { DataTableSkeleton } from "@/components/DataTable.skeleton";

export function PortfolioMetricsTableSkeleton() {
  return (
    <div className="flex h-auto flex-col md:h-[calc(100dvh-248px)]">
      <DataTableSkeleton rows={8} />
    </div>
  );
}
