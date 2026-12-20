// Shared pieces for the flat recharts treemaps (indices + holdings) so both
// render industry groups, colours and labels the same way.

// Inset applied to each side of an industry group, leaving a visible gutter
// between neighbouring groups instead of letting them touch.
export const GROUP_GAP = 0.5;

// Fixed header row so every industry label sits on the same height.
export const GROUP_HEADER_HEIGHT = 20;
export const GROUP_HEADER_FONT_SIZE = 11;
export const GROUP_HEADER_HEIGHT_COMPACT = 16;
export const GROUP_HEADER_FONT_SIZE_COMPACT = 10;

export const formatPercent = (value: number) => {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
};

// Tinted selected state for the active option in the treemap control
// dropdowns, so the current choice stays obvious while the menu is open.
export const selectedDropdownItemClass =
  "data-[state=checked]:bg-primary/10 data-[state=checked]:font-medium data-[state=checked]:text-primary focus:data-[state=checked]:bg-primary/20 focus:data-[state=checked]:text-primary";

export const getGroupHeaderHeight = (
  groupHeight: number,
  groupWidth: number,
  compact = false,
) => {
  const headerHeight = compact
    ? GROUP_HEADER_HEIGHT_COMPACT
    : GROUP_HEADER_HEIGHT;
  const minWidth = compact ? 40 : 48;

  if (groupHeight < headerHeight * 3 || groupWidth <= minWidth) {
    return 0;
  }

  return headerHeight;
};

export type RechartsTreeNode = {
  x: number;
  y: number;
  width: number;
  height: number;
  depth?: number;
  children?: RechartsTreeNode[];
};

export type GroupBounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
};

export const getGroupInnerBounds = (group: RechartsTreeNode): GroupBounds => {
  const left = group.x + GROUP_GAP;
  const top = group.y + GROUP_GAP;
  const width = Math.max(group.width - GROUP_GAP * 2, 0);
  const height = Math.max(group.height - GROUP_GAP * 2, 0);

  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
  };
};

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

let measurementContext: CanvasRenderingContext2D | null = null;

const getMeasurementContext = () => {
  if (typeof document === "undefined") {
    return null;
  }

  if (!measurementContext) {
    const canvas = document.createElement("canvas");
    measurementContext = canvas.getContext("2d");
  }

  return measurementContext;
};

export const getDynamicFontSize = (
  text: string,
  width: number,
  height: number,
  minFont = 10,
  maxFont = 28,
) => {
  const padding = 4;
  const maxPossible = Math.min(width, height) * 0.4;

  const ctx = getMeasurementContext();

  if (!ctx) {
    return minFont;
  }

  let fontSize = maxPossible;

  ctx.font = `${fontSize}px sans-serif`;

  while (
    ctx.measureText(text).width > width - padding * 2 &&
    fontSize > minFont
  ) {
    fontSize -= 1;
    ctx.font = `${fontSize}px sans-serif`;
  }

  return Math.min(Math.max(fontSize, minFont), maxFont);
};

export const themeColors = {
  light: {
    neutral: "#a0a0a0",
    posLight: "#7ddc91",
    posDark: "#1f6f31",
    negLight: "#e28080",
    negDark: "#991B1B",
  },
  dark: {
    neutral: "#a0a0a0",
    posLight: "#7ddc91",
    posDark: "#1f6f31",
    negLight: "#e28080",
    negDark: "#991B1B",
  },
};

export const getColorShade = (
  value: number,
  max: number,
  min: number,
  colors: typeof themeColors.light,
): string => {
  const { neutral, posLight, posDark, negLight, negDark } = colors;

  const maxAbs = Math.max(Math.abs(max), Math.abs(min));

  if (maxAbs === 0) {
    return neutral;
  }

  const neutralThreshold = 0.04 * maxAbs;

  if (Math.abs(value) <= neutralThreshold) {
    return neutral;
  }

  const parseColor = (color: string) => {
    const bigint = parseInt(color.slice(1), 16);

    return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
  };

  const interpolateColor = (start: string, end: string, t: number) => {
    const [r1, g1, b1] = parseColor(start);
    const [r2, g2, b2] = parseColor(end);

    return `rgb(${Math.round(r1 + (r2 - r1) * t)},${Math.round(
      g1 + (g2 - g1) * t,
    )},${Math.round(b1 + (b2 - b1) * t)})`;
  };

  if (value > 0) {
    const t = (value - neutralThreshold) / (maxAbs - neutralThreshold);

    return interpolateColor(posLight, posDark, Math.min(Math.max(t, 0), 1));
  }

  const t = (Math.abs(value) - neutralThreshold) / (maxAbs - neutralThreshold);

  return interpolateColor(negLight, negDark, Math.min(Math.max(t, 0), 1));
};
