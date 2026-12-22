import type { ColumnDef } from "@tanstack/react-table";

import {
  INDICATOR_ICONS,
  INTERPRETATIONS,
  METRIC_NAMES,
} from "@/lib/metric-meta";
import type { StrategyMetric } from "@/lib/types/strategy";

import {
  CenteredHeader,
  RelativeScoreFormula,
  ScaledValueFormula,
  ValueFormula,
} from "@/components/(dashboard)/portfolios/strategy/strategy-metric-formulas";
import { Badge } from "@/components/ui/badge";

export const strategyMetricsColumns: ColumnDef<StrategyMetric>[] = [
  {
    id: "weight",
    accessorFn: (row) => row.weight,
    header: "Metric",
    meta: { className: "px-2 xl:px-4" },
    enableHiding: false,
    cell: ({ row }) => {
      const metric = row.original;
      const [name, subscript] = metric.name.split("_");
      const IndicatorIcon = INDICATOR_ICONS[metric.indicator];

      return (
        <div className="flex w-full max-w-none flex-col justify-center gap-1.5 pl-0 whitespace-normal sm:pl-2 md:max-w-[300px] lg:max-w-[220px] xl:max-w-[300px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">
              {name}
              {subscript && <sub>{subscript}</sub>}
            </span>

            <Badge
              variant="outline"
              className="shrink-0 items-center gap-1 py-0 text-xs text-muted-foreground"
            >
              {metric.indicator}
              {IndicatorIcon && <IndicatorIcon className="size-3" />}
            </Badge>
          </div>

          <span className="text-xs text-muted-foreground">
            {METRIC_NAMES[metric.type] ?? metric.type} · {metric.period} trading
            days
          </span>
          <span className="text-wrap pt-1.5 text-xs text-muted-foreground sm:pt-2">
            {INTERPRETATIONS[metric.type]}
          </span>
        </div>
      );
    },
  },
  {
    id: "value",
    meta: { className: "px-1 text-center text-xs xl:px-2 xl:text-sm" },
    header: () => (
      <CenteredHeader
        label={
          <>
            Value
            <span className="text-muted-foreground pl-2">
              M<sub>i</sub>
            </span>
          </>
        }
      />
    ),
    cell: ({ row }) => (
      <div className="mx-auto w-full max-w-[140px] whitespace-normal p-1 text-center xl:max-w-[180px] xl:p-2 2xl:max-w-[220px]">
        <ValueFormula metric={row.original} />
      </div>
    ),
  },
  {
    id: "normalizedValue",
    meta: {
      className:
        "hidden px-1 text-center text-xs lg:table-cell xl:px-2 xl:text-sm",
    },
    header: () => (
      <CenteredHeader
        label={
          <>
            Scaled Value
            <span className="text-muted-foreground pl-2">
              M<sub>i</sub>
              <sup>S</sup>
            </span>
          </>
        }
      />
    ),
    cell: ({ row }) => (
      <div className="mx-auto w-full max-w-[140px] whitespace-normal p-1 text-center xl:max-w-[180px] xl:p-2 2xl:max-w-[220px]">
        <ScaledValueFormula metric={row.original} />
      </div>
    ),
  },
  {
    id: "relativeScore",
    meta: {
      className:
        "hidden px-1 text-center text-xs lg:table-cell xl:px-2 xl:text-sm",
    },
    header: () => (
      <CenteredHeader
        label={
          <>
            Relative Score
            <span className="text-muted-foreground pl-2">
              M<sub>i</sub>
              <sup>R</sup>
            </span>
          </>
        }
      />
    ),
    cell: ({ row }) => (
      <div className="mx-auto w-full max-w-[140px] whitespace-normal p-1 text-center xl:max-w-[180px] xl:p-2 2xl:max-w-[220px]">
        <RelativeScoreFormula metric={row.original} />
      </div>
    ),
  },
];
