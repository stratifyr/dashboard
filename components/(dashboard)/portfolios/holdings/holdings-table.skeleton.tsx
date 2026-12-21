import { DataTableSkeleton } from "@/components/data-table.skeleton";
import { Skeleton } from "@/components/ui/skeleton";

type HoldingsTableSkeletonProps = {
  rows?: number;
  heightClass?: string;
};

export function HoldingsTableSkeleton({
  rows = 10,
  heightClass = "flex-1",
}: HoldingsTableSkeletonProps) {
  return (
    <div className={`flex min-h-0 flex-col ${heightClass}`}>
      <div className="flex items-center justify-between gap-1 pb-2">
        <Skeleton className="h-9 w-full max-w-[300px] rounded-md" />
        <div className="flex shrink-0 flex-row gap-1">
          <Skeleton className="hidden h-9 w-28 rounded-md sm:block" />
          <Skeleton className="size-9 rounded-md" />
          <Skeleton className="size-9 rounded-md" />
        </div>
      </div>
      <DataTableSkeleton rows={rows} />
    </div>
  );
}
