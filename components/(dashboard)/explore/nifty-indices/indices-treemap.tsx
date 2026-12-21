"use client";

import { useMemo, useState } from "react";

import {
  ChevronDown,
  Layers,
  MoveDown,
  MoveUp,
  ProportionsIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { ResponsiveContainer, Treemap } from "recharts";

import { selectedDropdownItemClass, themeColors } from "@/lib/treemap";
import type { Index } from "@/lib/types";
import type { Portfolio } from "@/lib/types/portfolio";
import { asINR, asPL, getPctChange } from "@/lib/utils";

import { IndexSelector } from "@/components/(dashboard)/explore/index-selector";
import { IndicesTreemapCell } from "@/components/(dashboard)/explore/nifty-indices/indices-treemap-cell";
import {
  buildIndicesTreemapData,
  type IndicesGroupBy,
  type IndicesSizeMetric,
} from "@/components/(dashboard)/explore/nifty-indices/indices-treemap-data";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type IndicesTreeMapProps = {
  indices: Index[];
  portfolios: Portfolio[] | null;
};

export default function IndicesTreeMap({
  indices,
  portfolios,
}: IndicesTreeMapProps) {
  const { theme } = useTheme();

  const isDark = theme === "dark";
  const colors = isDark ? themeColors.dark : themeColors.light;

  const [selectedIndex, setSelectedIndex] = useState<Index | undefined>(
    () => indices.find((index) => index.name === "NIFTY 50") ?? indices[0],
  );

  const [sizeMetric, setSizeMetric] =
    useState<IndicesSizeMetric>("marketCap");

  const [groupBy, setGroupBy] = useState<IndicesGroupBy>("industry");

  const portfolioHoldingSymbols = useMemo(() => {
    if (!portfolios?.length) {
      return new Set<string>();
    }

    return new Set(
      portfolios.flatMap((portfolio) =>
        portfolio.holdings?.map((security) => security.symbol),
      ),
    );
  }, [portfolios]);

  const { data, maxLTP, minLTP } = useMemo(
    () =>
      buildIndicesTreemapData(
        selectedIndex,
        sizeMetric,
        groupBy,
        portfolioHoldingSymbols,
      ),
    [groupBy, portfolioHoldingSymbols, selectedIndex, sizeMetric],
  );

  if (!indices.length) {
    return null;
  }

  return (
    <div className="flex flex-col h-full w-full gap-4 pb-2">
      <div className="flex flex-col gap-3 sm:grid sm:grid-cols-3 sm:items-center">
        <div className="justify-self-start">
          <IndexSelector
            indices={indices}
            selectedIndex={selectedIndex}
            onSelect={setSelectedIndex}
            align="start"
          />
        </div>

        <div className="flex items-baseline justify-center sm:justify-self-center gap-2 sm:pl-15">
          <div className="text-2xl font-bold">
            {asINR(selectedIndex?.value || 0)}
          </div>

          {(() => {
            const change = getPctChange(
              selectedIndex?.value || 0,
              selectedIndex?.previousClose || 0,
            );

            return (
              <div
                className={`text-lg font-bold ${
                  change > 0 ? "text-profit" : change < 0 ? "text-loss" : ""
                }`}
              >
                <div className="flex flex-row items-center">
                  {change > 0 ? (
                    <MoveUp size={15} strokeWidth={4} />
                  ) : change < 0 ? (
                    <MoveDown size={15} strokeWidth={4} />
                  ) : null}
                  <span>({asPL(change)})</span>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:justify-self-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="justify-between gap-2 sm:w-auto"
              >
                <Layers />
                <span>{groupBy === "industry" ? "Industry" : "No group"}</span>
                <ChevronDown className="ml-auto opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuRadioGroup
                value={groupBy}
                onValueChange={(value) =>
                  setGroupBy(value as IndicesGroupBy)
                }
              >
                <DropdownMenuRadioItem
                  value="industry"
                  className={selectedDropdownItemClass}
                >
                  Industry
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="none"
                  className={selectedDropdownItemClass}
                >
                  No group
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="justify-between gap-2 sm:w-auto"
              >
                <ProportionsIcon />
                <span>
                  {sizeMetric === "marketCap" ? "Market Cap" : "Turnover"}
                </span>
                <ChevronDown className="ml-auto opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-0"
            >
              <DropdownMenuRadioGroup
                value={sizeMetric}
                onValueChange={(value) =>
                  setSizeMetric(value as IndicesSizeMetric)
                }
              >
                <DropdownMenuRadioItem
                  value="marketCap"
                  className={selectedDropdownItemClass}
                >
                  Market Cap
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem
                  value="turnover"
                  className={selectedDropdownItemClass}
                >
                  Turnover
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="h-full w-full overflow-hidden rounded-md">
        <ResponsiveContainer>
          <Treemap
            data={data}
            dataKey="size"
            type="flat"
            isAnimationActive={false}
            content={(props) => (
              <IndicesTreemapCell
                {...props}
                isDark={isDark}
                colors={colors}
                maxLTP={maxLTP}
                minLTP={minLTP}
              />
            )}
          />
        </ResponsiveContainer>
      </div>
    </div>
  );
}
