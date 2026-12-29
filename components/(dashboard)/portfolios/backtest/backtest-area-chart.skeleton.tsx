import { Skeleton } from "@/components/ui/skeleton";

export function BackTestAreaChartSkeleton() {
  return (
    <div className="flex min-h-0 w-full flex-col gap-2 rounded-none border-0 py-0 shadow-none md:flex-1">
      <div className="grid shrink-0 grid-cols-1 items-center gap-3 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <Skeleton className="h-4 w-24 rounded-sm" />
          <Skeleton className="h-3.5 w-40 max-w-full rounded-sm" />
        </div>
        <div className="flex min-w-0 justify-center">
          <div className="flex w-full max-w-[280px] flex-col items-stretch gap-1.5 lg:w-auto lg:max-w-none lg:items-start">
            <div className="flex w-full items-center justify-center gap-2 px-2.5 py-1.5 lg:w-auto lg:justify-start">
              <Skeleton className="size-4 shrink-0 rounded-sm" />
              <Skeleton className="h-4 w-50 max-w-full rounded-sm" />
            </div>
            <div className="flex w-full flex-row gap-1">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton
                  key={index}
                  className="h-7 min-w-0 flex-1 rounded-md sm:h-6"
                />
              ))}
            </div>
          </div>
        </div>
        <div className="flex w-full min-w-0 flex-col gap-1 text-xs sm:text-sm lg:w-auto lg:min-w-[180px] lg:justify-self-end">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-2">
              <Skeleton className="size-2 shrink-0 rounded-xs" />
              <Skeleton className="h-3.5 w-25 max-w-full rounded-sm" />
            </div>
            <Skeleton className="h-3.5 w-14 shrink-0 rounded-sm" />
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-2">
              <Skeleton className="size-2 shrink-0 rounded-xs" />
              <Skeleton className="h-3.5 w-25 max-w-full rounded-sm" />
            </div>
            <Skeleton className="h-3.5 w-14 shrink-0 rounded-sm" />
          </div>
        </div>
      </div>
      <div className="flex flex-col px-3 pb-0 sm:px-4 md:min-h-0 md:flex-1">
        <div className="flex h-[52dvh] max-h-[420px] min-h-[260px] w-full flex-col md:h-0 md:max-h-none md:min-h-0 md:flex-1">
          <div className="flex min-h-0 flex-1">
            <div className="w-10 shrink-0" />
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <div className="absolute inset-0 flex flex-col justify-between">
                {Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="h-px w-full bg-border/50" />
                ))}
              </div>
              <svg
                viewBox="0 0 1000 300"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-0 size-full animate-pulse text-accent"
              >
                <path
                  d="M0 190 L80 150 L140 210 L200 130 L260 170 L320 235 L380 180 L450 90 L520 150 L580 60 L640 120 L700 95 L760 160 L820 210 L880 120 L940 90 L1000 80 L1000 300 L0 300 Z"
                  fill="currentColor"
                  opacity="0.16"
                />
                <path
                  d="M0 205 L70 190 L130 240 L190 195 L250 225 L310 260 L370 220 L440 185 L510 205 L580 190 L650 220 L710 210 L780 195 L840 250 L900 165 L960 150 L1000 155"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  opacity="0.35"
                />
              </svg>
            </div>
            <div className="hidden w-14 shrink-0 sm:block" />
          </div>
          <div className="flex items-center justify-between gap-2 pb-1 pl-10 pt-3 sm:pr-14">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton
                key={index}
                className={`h-3.5 w-10 rounded-sm ${
                  index % 2 === 1 ? "hidden sm:block" : ""
                }`}
              />
            ))}
          </div>
        </div>
        <div className="flex w-full shrink-0 flex-row flex-wrap items-center justify-center gap-x-4 gap-y-2 p-3 sm:gap-x-6 sm:p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-2">
              <Skeleton className="size-2 rounded-full" />
              <Skeleton className="h-3.5 w-25 rounded-sm" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
