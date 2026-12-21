import {
  formatPercent,
  getGroupHeaderHeight,
  getGroupInnerBounds,
  GROUP_HEADER_FONT_SIZE,
  GROUP_HEADER_FONT_SIZE_COMPACT,
} from "@/lib/treemap";

type GroupContentProps = {
  x: number;
  y: number;
  width: number;
  height: number;
  name: string;
  change: number;
  isDark: boolean;
  compact?: boolean;
};

export function GroupContent({
  x,
  y,
  width,
  height,
  name,
  change,
  isDark,
  compact = false,
}: GroupContentProps) {
  const bounds = getGroupInnerBounds({ x, y, width, height });
  const headerHeight = getGroupHeaderHeight(
    bounds.height,
    bounds.width,
    compact,
  );
  const showLabel = headerHeight > 0;
  const fontSize = compact
    ? GROUP_HEADER_FONT_SIZE_COMPACT
    : GROUP_HEADER_FONT_SIZE;
  const showChange = !compact || bounds.width >= 84;

  return (
    <g>
      <rect
        x={bounds.left}
        y={bounds.top}
        width={bounds.width}
        height={bounds.height}
        fill={isDark ? "#000000" : "#ffffff"}
      />

      {showLabel && (
        <foreignObject
          x={bounds.left}
          y={bounds.top}
          width={bounds.width}
          height={headerHeight}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: compact ? 4 : 6,
              boxSizing: "border-box",
              height: "100%",
              padding: compact ? "0 4px" : "0 6px",
              overflow: "hidden",
              whiteSpace: "nowrap",
              fontSize,
              lineHeight: 1,
              fontWeight: 350,
              color: isDark ? "#ffffff" : "#000000",
            }}
            title={`${name} • ${formatPercent(change)}`}
          >
            <span
              style={{
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {name}
            </span>

            {showChange && (
              <span
                style={{ flexShrink: 0 }}
                className={
                  change > 0 ? "text-profit" : change < 0 ? "text-loss" : ""
                }
              >
                {formatPercent(change)}
              </span>
            )}
          </div>
        </foreignObject>
      )}
    </g>
  );
}
