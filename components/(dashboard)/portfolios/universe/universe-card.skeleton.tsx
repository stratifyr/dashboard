import { Skeleton } from "@/components/ui/skeleton";

export function UniverseCardSkeleton() {
  return (
    <div className="relative">
      <div className="border-b px-2 pb-2">
        <div className="flex flex-col items-start gap-3 lg:flex-row">
          <div className="flex flex-col gap-2">
            <div className="flex flex-row items-center gap-2">
              <Skeleton className="h-6 w-36 md:h-7 md:w-44" />
              <HeaderBadgeSkeleton className="w-20" />
            </div>
            <Skeleton className="h-3.5 w-48 max-w-full" />
          </div>
          <div className="flex max-h-[52px] max-w-[750px] flex-wrap content-start items-center gap-1 overflow-hidden pr-10 lg:ml-auto">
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
