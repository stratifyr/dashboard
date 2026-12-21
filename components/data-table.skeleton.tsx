import { Skeleton } from "@/components/ui/skeleton";

type DataTableSkeletonProps = {
  rows?: number;
};

export function DataTableSkeleton({ rows = 10 }: DataTableSkeletonProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border">
        <div className="hidden items-center gap-4 border-b bg-muted/40 px-4 py-3 sm:flex">
          <Skeleton className="h-3.5 w-10" />
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="ml-auto h-3.5 w-20" />
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-16" />
        </div>
        <div className="divide-y">
          {Array.from({ length: rows }).map((_, index) => (
            <div
              key={index}
              className={`flex items-center gap-4 px-4 py-3 ${
                index >= 7 ? "hidden sm:flex" : "flex"
              }`}
            >
              <Skeleton className="size-8 shrink-0 rounded-full" />
              <div className="flex min-w-0 flex-[2] flex-col gap-1.5">
                <Skeleton className="h-3.5 w-28 max-w-full" />
                <Skeleton className="h-3.5 w-20 max-w-full" />
              </div>
              <Skeleton className="hidden h-3.5 w-20 shrink-0 md:block" />
              <Skeleton className="hidden h-3.5 w-16 shrink-0 lg:block" />
              <Skeleton className="ml-auto h-3.5 w-16 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
