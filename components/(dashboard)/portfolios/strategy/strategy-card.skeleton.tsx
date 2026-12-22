import { Skeleton } from "@/components/ui/skeleton";

export function StrategyCardSkeleton() {
  return (
    <>
      <div className="relative shrink-0">
        <div className="border-b px-2 pb-2">
          <div className="flex min-w-0 flex-col items-stretch gap-3 lg:flex-row lg:items-center">
            <div className="flex w-full min-w-0 flex-col gap-2 lg:w-auto">
              <div className="flex min-w-0 flex-wrap items-center gap-2 pr-8">
                <Skeleton className="h-6 w-40 max-w-full md:h-7 md:w-48" />
                <HeaderBadgeSkeleton className="w-20" />
                <HeaderBadgeSkeleton className="w-16" />
              </div>
              <Skeleton className="h-3.5 w-52 max-w-full" />
            </div>
            <div className="hidden flex-wrap items-center gap-x-6 pt-2 lg:ml-auto lg:flex lg:pr-10">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="flex min-w-[60px] flex-col items-center gap-0.5"
                >
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <ScoreFormulaSkeleton />
    </>
  );
}

function HeaderBadgeSkeleton({ className = "w-20" }: { className?: string }) {
  return <Skeleton className={`h-5 shrink-0 rounded-md ${className}`} />;
}

function ScoreFormulaSkeleton() {
  return (
    <div className="shrink-0 p-3 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:gap-x-4 sm:gap-y-3">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-5 w-4" />
        <div className="flex w-full flex-wrap items-center justify-center gap-x-2 gap-y-2 sm:w-auto sm:gap-x-3 sm:gap-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center gap-2 sm:gap-3">
              {index > 0 && <Skeleton className="h-5 w-3" />}
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3.5 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <Skeleton className="mx-auto mt-2 h-3.5 w-64 max-w-full sm:mt-3 lg:hidden" />
    </div>
  );
}
