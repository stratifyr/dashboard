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
    enableHiding: false,
    cell: ({ row }) => {
      const metric = row.original;
      const [name, subscript] = metric.name.split("_");
      const IndicatorIcon = INDICATOR_ICONS[metric.indicator];

      return (
        <div className="flex flex-col justify-center gap-1.5 pl-2 max-w-[300px] whitespace-normal">
          <div className="flex flex-row justify-between">
            <div className="flex items-center gap-2">
              <span className="font-medium">
                {name}
                {subscript && <sub>{subscript}</sub>}
              </span>

              <Badge
                variant="outline"
                className="items-center gap-1 py-0 text-xs text-muted-foreground"
              >
                {metric.indicator}
                {IndicatorIcon && <IndicatorIcon className="size-3" />}
              </Badge>
            </div>
          </div>

          <span className="text-xs text-muted-foreground">
            {METRIC_NAMES[metric.type] ?? metric.type} · {metric.period} trading
            days
          </span>
          <span className="text-xs text-wrap pt-2 text-muted-foreground">
            {INTERPRETATIONS[metric.type]}
          </span>
        </div>
      );
    },
  },
  {
    id: "value",
    meta: { className: "hidden md:table-cell" },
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
      <div className="mx-auto w-[250px] p-2 text-center">
        <ValueFormula metric={row.original} />
      </div>
    ),
  },
  {
    id: "normalizedValue",
    meta: { className: "hidden md:table-cell" },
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
      <div className="mx-auto w-[250px] p-2 text-center">
        <ScaledValueFormula metric={row.original} />
      </div>
    ),
  },
  {
    id: "relativeScore",
    meta: { className: "hidden md:table-cell" },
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
      <div className="mx-auto w-[250px] p-2 text-center">
        <RelativeScoreFormula metric={row.original} />
      </div>
    ),
  },
];
