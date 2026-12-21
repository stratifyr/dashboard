import { Skeleton } from "@/components/ui/skeleton";

export function HoldingsTreeMapSkeleton() {
  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-2">
      <div className="flex w-full min-w-0 items-center gap-2">
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 pt-1 lg:flex-none">
          <Skeleton className="h-10 w-28 rounded-md sm:h-6 sm:w-24" />
          <Skeleton className="h-10 w-24 rounded-md sm:h-6 sm:w-20" />
        </div>
        <div className="hidden min-w-0 flex-1 items-center justify-end gap-2 lg:flex">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-5 w-24 rounded-md" />
          ))}
        </div>
      </div>
      <div className="grid min-h-[300px] w-full flex-1 grid-cols-12 grid-rows-5 gap-1 overflow-hidden rounded-md sm:min-h-[360px] sm:gap-1.5 lg:min-h-[280px]">
        <Skeleton className="col-span-6 row-span-4 h-full w-full rounded-md" />
        <Skeleton className="col-span-3 row-span-2 h-full w-full rounded-md" />
        <Skeleton className="col-span-3 row-span-3 h-full w-full rounded-md" />
        <Skeleton className="col-span-3 row-span-3 h-full w-full rounded-md" />
        <Skeleton className="col-span-3 row-span-2 h-full w-full rounded-md" />
        <Skeleton className="col-span-6 row-span-1 h-full w-full rounded-md" />
      </div>
    </div>
  );
}
