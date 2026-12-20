import { Skeleton } from "@/components/ui/skeleton";

function HeaderBadgeSkeleton({ className = "w-20" }: { className?: string }) {
  return <Skeleton className={`h-5 shrink-0 rounded-md ${className}`} />;
}

function ScoreFormulaSkeleton() {
  return (
    <div className="p-8">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-5 w-4" />
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              {index > 0 && <Skeleton className="h-5 w-3" />}
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3.5 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StrategyCardSkeleton() {
  return (
    <>
      <div className="relative">
        <div className="border-b px-2 pb-2">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-6 w-40 md:h-7 md:w-48" />
                <HeaderBadgeSkeleton className="w-20" />
                <HeaderBadgeSkeleton className="w-16" />
              </div>
              <Skeleton className="h-3.5 w-52 max-w-full" />
            </div>
            <div className="flex flex-row flex-wrap gap-4 pr-10 pt-2 md:gap-6 lg:ml-auto">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="flex min-w-[60px] flex-col items-center gap-1"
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
