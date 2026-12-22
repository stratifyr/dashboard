import React from "react";

type AllocationLegendProps = {
  item: { name: string; allocation: number };
  total: number;
  onSelect: () => void;
  color?: string;
};

export const AllocationLegend: React.FC<AllocationLegendProps> = ({
  item,
  total,
  onSelect,
  color,
}) => (
  <button
    type="button"
    className="flex w-full min-w-0 items-center justify-between gap-2 rounded-md px-1 py-0.5 text-left transition hover:bg-muted focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
    onMouseEnter={onSelect}
    onFocus={onSelect}
    onClick={onSelect}
  >
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-sm"
        style={{ backgroundColor: color }}
      />
      <span className="truncate">{item.name}</span>
    </span>
    <span className="shrink-0 tabular-nums">
      {((item.allocation / total) * 100).toFixed(2)}%
    </span>
  </button>
);
