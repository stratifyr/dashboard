import { Skeleton } from "@/components/ui/skeleton";

export function UniverseCardSkeleton() {
  return (
    <div className="relative shrink-0">
      <div className="border-b px-2 pb-2">
        <div className="flex flex-col items-start gap-3 xl:flex-row xl:items-center">
          <div className="flex w-full min-w-0 flex-col gap-2 xl:w-auto">
            <div className="flex min-w-0 flex-wrap items-center gap-2 pr-8">
              <Skeleton className="h-6 w-36 max-w-full md:h-7 md:w-44" />
              <HeaderBadgeSkeleton className="w-20" />
            </div>
            <Skeleton className="h-3.5 w-48 max-w-full" />
          </div>
          <div className="hidden max-h-[52px] w-full flex-wrap content-start items-center gap-1 overflow-hidden xl:ml-auto xl:flex xl:w-auto xl:max-w-[750px] xl:justify-end xl:pr-10">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-6 w-24 rounded-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function HeaderBadgeSkeleton({ className = "w-20" }: { className?: string }) {
  return <Skeleton className={`h-5 shrink-0 rounded-md ${className}`} />;
}
