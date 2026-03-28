import React from "react";

type AllocationLegendProps = {
  item: { name: string; allocation: number };
  total: number;
  onHover: () => void;
  color?: string;
};

export const AllocationLegend: React.FC<AllocationLegendProps> = ({
  item,
  total,
  onHover,
  color,
}) => (
  <div
    className="flex items-center justify-between px-1 rounded-md transition hover:bg-muted"
    onMouseEnter={onHover}
  >
    <div className="flex items-center gap-2">
      <span
        className="h-2.5 w-2.5 rounded-sm"
        style={{ backgroundColor: color }}
      />
      <span className="max-w-[75px] md:max-w-[150px] truncate">
        {item.name}
      </span>
    </div>
    <span>{((item.allocation / total) * 100).toFixed(2)}%</span>
  </div>
);
