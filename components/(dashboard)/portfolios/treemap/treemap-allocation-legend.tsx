import { formatPercent } from "@/lib/treemap";
import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";

export type AllocationItem = {
  name: string;
  allocation: number;
  change?: number;
};

type TreemapAllocationLegendProps = {
  items: AllocationItem[];
};

export function TreemapAllocationLegend({
  items,
}: TreemapAllocationLegendProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 pl-1.5">
      {items.map((item) => (
        <Badge
          key={item.name}
          className="flex min-w-0 max-w-full items-center gap-1.5 px-2 text-xs"
          variant="ghost"
        >
          <span
            className="max-w-[8rem] truncate text-muted-foreground"
            title={item.name}
          >
            {item.name}
          </span>

          <span className="font-medium tabular-nums">
            {formatAllocation(item.allocation)}
          </span>

          {item.change !== undefined && (
            <span
              className={cn(
                "tabular-nums",
                item.change > 0
                  ? "text-profit"
                  : item.change < 0
                    ? "text-loss"
                    : "text-muted-foreground",
              )}
            >
              ({formatPercent(item.change)})
            </span>
          )}
        </Badge>
      ))}
    </div>
  );
}

const formatAllocation = (value: number) => `${Number(value.toFixed(2))}%`;
