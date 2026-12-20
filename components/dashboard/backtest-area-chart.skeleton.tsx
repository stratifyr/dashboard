import { Skeleton } from "@/components/ui/skeleton";

export function BackTestAreaChartSkeleton() {
  return (
    <div className="flex h-auto w-full flex-col gap-2 rounded-none border-0 pb-2 pt-4 sm:pt-0 md:min-h-0 md:flex-1">
      <div className="grid shrink-0 grid-cols-1 gap-4 px-4 py-4 md:grid-cols-3 md:items-center md:gap-0">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-4 w-24 rounded-sm" />
          <Skeleton className="h-3.5 w-40 max-w-full rounded-sm" />
        </div>
        <div className="flex justify-center">
          <div className="flex w-full max-w-[340px] flex-col items-start gap-1">
            <div className="flex items-center gap-2 px-2.5 py-1">
              <Skeleton className="size-4 rounded-sm" />
              <Skeleton className="h-4 w-48 max-w-full rounded-sm" />
            </div>
            <div className="flex w-full flex-row flex-wrap justify-between gap-1">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-6 w-9 rounded-md" />
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-1 text-sm md:justify-self-end">
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Skeleton className="size-2 rounded-xs" />
              <Skeleton className="h-3.5 w-14 rounded-sm" />
            </div>
            <Skeleton className="h-3.5 w-14 rounded-sm" />
          </div>
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Skeleton className="size-2 rounded-xs" />
              <Skeleton className="h-3.5 w-12 rounded-sm" />
            </div>
            <Skeleton className="h-3.5 w-12 rounded-sm" />
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-4 md:min-h-0">
        <div className="flex min-h-[50dvh] flex-1 flex-col md:min-h-0">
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
        <div className="flex w-full flex-row flex-wrap items-center justify-center gap-x-6 gap-y-2 p-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-2">
              <Skeleton className="size-2.5 rounded-full" />
              <Skeleton className="h-3.5 w-16 rounded-sm" />
              <Skeleton className="h-3.5 w-10 rounded-sm" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
