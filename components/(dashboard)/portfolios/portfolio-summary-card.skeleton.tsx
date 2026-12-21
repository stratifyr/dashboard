import { Skeleton } from "@/components/ui/skeleton";

type PortfolioSummaryCardSkeletonProps = {
  single?: boolean;
};

export function PortfolioSummaryCardSkeleton({
  single = false,
}: PortfolioSummaryCardSkeletonProps) {
  return (
    <div className="relative">
      <div className="border-b px-2 pb-2">
        <div className="flex flex-col items-stretch gap-2 p-0 sm:gap-3 lg:flex-row lg:items-center lg:gap-4">
          <div
            className={`flex min-w-0 flex-col gap-1.5 sm:gap-2 ${
              single ? "pr-8 lg:pr-0" : ""
            }`}
          >
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <Skeleton className="h-6 w-36 md:h-7 md:w-44" />
              <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5 lg:ml-0">
                <HeaderBadgeSkeleton className="w-20" />
                <HeaderBadgeSkeleton className={single ? "w-16" : "w-24"} />
              </div>
            </div>
            <div className="hidden flex-wrap items-center gap-x-2 gap-y-0.5 lg:flex">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3.5 w-36" />
            </div>
          </div>
          <div
            className={`grid w-full grid-cols-2 items-start gap-1 sm:gap-3 lg:w-auto lg:flex-1 lg:gap-5 xl:grid-cols-3 ${
              single ? "lg:pr-8" : ""
            }`}
          >
            <div className="hidden xl:block">
              <StatBlockSkeleton />
            </div>
            <StatBlockSkeleton />
            <StatBlockSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}

function HeaderBadgeSkeleton({ className = "w-20" }: { className?: string }) {
  return <Skeleton className={`h-5 shrink-0 rounded-md ${className}`} />;
}

function StatBlockSkeleton() {
  return (
    <div className="flex min-w-0 flex-row flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 px-0.5 py-0.5 text-center sm:gap-x-2 lg:flex-col lg:flex-nowrap lg:gap-x-0 lg:gap-y-1">
      <Skeleton className="h-3.5 w-10 min-[380px]:h-4 sm:h-4 lg:h-3.5" />
      <div className="flex items-baseline gap-1">
        <Skeleton className="h-4 w-16 min-[380px]:h-5 lg:h-7 lg:w-24" />
        <Skeleton className="hidden h-3.5 w-8 sm:block lg:hidden" />
      </div>
    </div>
  );
}
