import type { Index } from "@/lib/types";

export interface IndicesTreemapNode {
  name: string;
  depth?: number;
  image?: string;
  symbol?: string;
  size: number;
  ltpPercent?: number;
  isPortfolioHolding?: boolean;
  industry?: string;
  change?: number;
  children?: IndicesTreemapNode[];
  [key: string]: unknown;
}

export type IndicesSizeMetric = "turnover" | "marketCap";

export type IndicesGroupBy = "none" | "industry";

const UNKNOWN_INDUSTRY = "Other";

export function buildIndicesTreemapData(
  selectedIndex: Index | undefined,
  sizeMetric: IndicesSizeMetric,
  groupBy: IndicesGroupBy,
  portfolioHoldingSymbols: Set<string | undefined>,
) {
  if (!selectedIndex) {
    return {
      data: [],
      maxLTP: 0,
      minLTP: 0,
    };
  }

  let maxLTP = -Infinity;
  let minLTP = Infinity;

  const leaves: IndicesTreemapNode[] = selectedIndex.constituents.map((s) => {
    const ltp = Number(s.ltp) || 0;
    const volume = Number(s.volume) || 0;
    const freeFloatShares = Number(s.freeFloatShares) || 0;
    const previousClose = Number(s.previousClose) || 0;

    const turnover = ltp * volume;
    const marketCap = ltp * freeFloatShares;

    const ltpPercent =
      previousClose > 0 ? ((ltp - previousClose) / previousClose) * 100 : 0;

    maxLTP = Math.max(maxLTP, ltpPercent);
    minLTP = Math.min(minLTP, ltpPercent);

    return {
      name: s.name,
      image: s.image,
      symbol: s.symbol,
      industry: s.industry,
      size: sizeMetric === "turnover" ? turnover : marketCap,
      ltpPercent,
      isPortfolioHolding: portfolioHoldingSymbols.has(s.symbol),
    };
  });

  const data =
    groupBy === "industry"
      ? groupConstituentsByIndustry(leaves)
      : leaves.sort((a, b) => b.size - a.size);

  return {
    data,
    maxLTP: maxLTP === -Infinity ? 0 : maxLTP,
    minLTP: minLTP === Infinity ? 0 : minLTP,
  };
}

const groupConstituentsByIndustry = (
  leaves: IndicesTreemapNode[],
): IndicesTreemapNode[] => {
  const groups = new Map<string, IndicesTreemapNode[]>();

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

      const change =
        size > 0
          ? sortedChildren.reduce(
              (sum, child) => sum + (child.ltpPercent ?? 0) * child.size,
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
