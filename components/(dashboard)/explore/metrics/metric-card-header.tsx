"use client";

import { useMemo, useState } from "react";

import { ChevronDown, ChevronsUpDown } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { METRIC_NAMES } from "@/lib/metric-meta";
import {
  type Metric,
  METRIC_RANGES,
  type MetricRange,
} from "@/lib/types/metric";
import type { MarketData, Security } from "@/lib/types/security";
import { cn, formatCurrency } from "@/lib/utils";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CardHeader, CardTitle } from "@/components/ui/card";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type MetricCardHeaderProps = {
  metric: Metric;
  metricTypes: Metric["type"][];
  onSelectType: (type: Metric["type"]) => void;
  securities: Security[];
  securitySymbol: string;
  historicalData: MarketData[];
  range: MetricRange;
  onRangeChange: (range: MetricRange) => void;
  ltp: number;
  currency: "INR" | "USD";
};

export function MetricCardHeader({
  metric,
  metricTypes,
  onSelectType,
  securities,
  securitySymbol,
  historicalData,
  range,
  onRangeChange,
  ltp,
  currency,
}: MetricCardHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const selected = securities.find(
    (security) => security.symbol === securitySymbol,
  );

  const periodChange = useMemo(() => {
    if (!historicalData.length || !Number.isFinite(ltp)) {
      return null;
    }

    const sorted = [...historicalData].sort((a, b) =>
      a.date.localeCompare(b.date),
    );
    const startPrice = Number(sorted[0]?.close);

    if (!Number.isFinite(startPrice) || startPrice <= 0) {
      return null;
    }

    return ((ltp - startPrice) / startPrice) * 100;
  }, [historicalData, ltp]);

  const isUp = (periodChange ?? 0) >= 0;

  const periodChangeText =
    periodChange === null
      ? null
      : `${periodChange >= 0 ? "+" : ""}${periodChange.toFixed(2)}%`;

  const selectSecurity = (symbol: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("symbol", symbol);

    router.replace(`${pathname}?${params.toString()}`);
    setOpen(false);
  };

  return (
    <CardHeader className="shrink-0 px-4 pb-2">
      <CardTitle className="sr-only">
        {securitySymbol} {METRIC_NAMES[metric.type] ?? metric.type} chart
      </CardTitle>

      <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                role="combobox"
                aria-expanded={open}
                className="h-14 w-full justify-start gap-3 px-2 py-0 sm:w-[260px]"
              >
                <Avatar className="size-10 shrink-0">
                  <AvatarImage
                    src={`/securities/${selected?.symbol ?? ""}.svg`}
                    alt={selected?.name || ""}
                  />
                  <AvatarFallback className="rounded-lg text-sm">
                    {(selected?.symbol || "?").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <span className="flex min-w-0 flex-col items-start leading-tight gap-1.5">
                  <span className="truncate text-sm font-semibold">
                    {selected?.symbol || "—"}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {selected?.name || ""}
                  </span>
                </span>

                <ChevronsUpDown
                  data-icon="inline-end"
                  className="ml-auto shrink-0 text-muted-foreground"
                />
              </Button>
            </PopoverTrigger>

            <PopoverContent
              className="w-[var(--radix-popover-trigger-width)] p-0"
              align="start"
            >
              <Command>
                <CommandInput placeholder="Search security" />
                <CommandList>
                  <CommandEmpty>No security found.</CommandEmpty>
                  <CommandGroup>
                    {securities.map((security) => (
                      <CommandItem
                        key={security.id}
                        value={`${security.symbol} ${security.name}`}
                        onSelect={() => selectSecurity(security.symbol)}
                        className="w-full"
                      >
                        <Avatar className="size-8 shrink-0">
                          <AvatarImage
                            src={`/securities/${security.symbol}.svg`}
                            alt={security.name}
                          />
                          <AvatarFallback className="rounded-lg text-xs">
                            {security.symbol.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>

                        <span className="flex min-w-0 flex-col items-start leading-tight">
                          <span className="truncate text-sm font-medium">
                            {security.symbol}
                          </span>
                          <span className="truncate text-xs text-muted-foreground">
                            {security.name}
                          </span>
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          <span className="hidden shrink-0 flex-col items-end gap-0.5 leading-none tabular-nums sm:flex">
            <span className="text-sm font-medium">
              {Number.isFinite(ltp) ? formatCurrency(ltp, currency) : "—"}
            </span>
            {periodChangeText && (
              <span
                className={cn(
                  "text-xs font-medium",
                  isUp ? "text-profit" : "text-loss",
                )}
              >
                {periodChangeText}
              </span>
            )}
          </span>
        </div>

        <ToggleGroup
          type="single"
          variant="outline"
          size="default"
          value={range}
          aria-label="Date range"
          onValueChange={(value) => {
            if (value) {
              onRangeChange(value as MetricRange);
            }
          }}
          className="self-center justify-self-center"
        >
          {METRIC_RANGES.map((preset) => (
            <ToggleGroupItem key={preset} value={preset} className="px-3">
              {preset}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div className="flex min-w-0 items-center justify-end lg:justify-self-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                aria-label={`Select metric, currently ${metric.type}`}
                className="h-14 w-full justify-between gap-2 px-2 py-0 lg:w-[220px]"
              >
                <span className="flex min-w-0 flex-col items-start leading-tight">
                  <span className="truncate text-sm font-medium">
                    {metric.type}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {METRIC_NAMES[metric.type] ?? metric.type}
                  </span>
                </span>

                <ChevronDown
                  data-icon="inline-end"
                  className="text-muted-foreground"
                />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="max-h-60 w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto"
            >
              <DropdownMenuGroup>
                {metricTypes.map((type) => (
                  <DropdownMenuItem
                    key={type}
                    onSelect={() => onSelectType(type)}
                    aria-current={metric.type === type ? "true" : undefined}
                    className={cn(
                      "flex flex-col items-start",
                      metric.type === type &&
                        "bg-accent text-accent-foreground",
                    )}
                  >
                    <span className="font-medium">{type}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {METRIC_NAMES[type] ?? type}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </CardHeader>
  );
}
