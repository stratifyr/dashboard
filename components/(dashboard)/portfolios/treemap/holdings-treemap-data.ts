import type { PortfolioHolding } from "@/lib/types/portfolio";

export type ColorMetric = "today" | "total";

export type GroupBy = "none" | "industry";

export type PortfolioAllocation = {
  name: string;
  allocation: number;
  totalPlPercent: number;
  todayPlPercent: number;
};

export interface TreeMapNode {
  name: string;
  image?: string;
  symbol?: string;
  size: number;
  industry?: string;
  plPercent?: number;
  ltpPercent?: number;
  change?: number;
  children?: TreeMapNode[];

  [key: string]: unknown;
}

export type ValueRange = {
  ltp: number;
  pl: number;
};

const UNKNOWN_INDUSTRY = "Unknown Industry";

export function buildHoldingsTreemapData(
  securities: PortfolioHolding[],
  groupBy: GroupBy,
  colorMetric: ColorMetric,
) {
  let maxLTP = -Infinity;
  let minLTP = Infinity;
  let maxPL = -Infinity;
  let minPL = Infinity;

  const leaves: TreeMapNode[] = securities.map((s) => {
    const ltpPercent = calculateLtpPercent(s.ltp, s.previousClose);
    const plPercent = calculatePlPercent(s.pl || 0, s.invested || 1);

    maxLTP = Math.max(maxLTP, ltpPercent);
    minLTP = Math.min(minLTP, ltpPercent);
    maxPL = Math.max(maxPL, plPercent);
    minPL = Math.min(minPL, plPercent);

    return {
      name: s.name,
      image: s.image,
      symbol: s.symbol,
      industry: s.industry || UNKNOWN_INDUSTRY,
      size: Number(s.marketValue * s.forexRate || 0),
      plPercent,
      ltpPercent,
    };
  });

  const industryGroups = groupHoldingsByIndustry(leaves, colorMetric);

  return {
    data:
      groupBy === "industry"
        ? industryGroups
        : [...leaves].sort((a, b) => b.size - a.size),
    industryGroups,
    maxValues: {
      ltp: maxLTP === -Infinity ? 0 : maxLTP,
      pl: maxPL === -Infinity ? 0 : maxPL,
    },
    minValues: {
      ltp: minLTP === Infinity ? 0 : minLTP,
      pl: minPL === Infinity ? 0 : minPL,
    },
  };
}

const calculateLtpPercent = (
  ltp: string | number,
  prevClose: string | number,
) => {
  const prev = Number(prevClose);

  return prev > 0 ? ((Number(ltp) - prev) * 100) / prev : 0;
};

const calculatePlPercent = (pl: string | number, invested: string | number) => {
  const inv = Number(invested) || 1;

  return (Number(pl) / inv) * 100;
};

const groupHoldingsByIndustry = (
  leaves: TreeMapNode[],
  colorMetric: ColorMetric,
): TreeMapNode[] => {
  const groups = new Map<string, TreeMapNode[]>();

  for (const leaf of leaves) {
    const industry = leaf.industry?.trim() || UNKNOWN_INDUSTRY;
    const siblings = groups.get(industry);

    if (siblings) {
      siblings.push(leaf);
    } else {
      groups.set(industry, [leaf]);
    }
  }

  return Array.from(groups.entries())
    .map(([industry, children]) => {
      const sortedChildren = [...children].sort((a, b) => b.size - a.size);
      const size = sortedChildren.reduce((sum, child) => sum + child.size, 0);

      // Value-weighted so an industry's change reflects where the money is.
      const change =
        size > 0
          ? sortedChildren.reduce(
              (sum, child) =>
                sum +
                (colorMetric === "today"
                  ? (child.ltpPercent ?? 0)
                  : (child.plPercent ?? 0)) *
                  child.size,
              0,
            ) / size
          : 0;

      return {
        name: industry,
        industry,
        size,
        change,
        children: sortedChildren,
      };
    })
    .sort((a, b) => b.size - a.size);
};
