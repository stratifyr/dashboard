import type { ReactNode } from "react";

import type { StrategyMetric } from "@/lib/types/strategy";
import { cn } from "@/lib/utils";

type CenteredHeaderProps = {
  label: ReactNode;
};

export function CenteredHeader({ label }: CenteredHeaderProps) {
  return (
    <div className="flex w-full items-center justify-center whitespace-nowrap text-center">
      {label}
    </div>
  );
}

type FormulaFractionProps = {
  numerator: ReactNode;
  denominator: ReactNode;
  lineWidth?: string;
};

export function FormulaFraction({
  numerator,
  denominator,
  lineWidth = "w-20",
}: FormulaFractionProps) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <span className="whitespace-nowrap">{numerator}</span>
      <div className={cn("border-t border-current/70", lineWidth)} />
      <span className="whitespace-nowrap">{denominator}</span>
    </div>
  );
}

type ValueFormulaProps = {
  metric: { type: StrategyMetric["type"]; period: number | string };
};

export function ValueFormula({ metric }: ValueFormulaProps) {
  const { type, period: n } = metric;

  switch (type) {
    case "SMA":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (P<sub>1</sub> + P<sub>2</sub> + ... + P<sub>{n}</sub>)
              </>
            }
            denominator={<>{n}</>}
            lineWidth="w-full"
          />
          <span className="text-xs text-muted-foreground text-center">
            P : Closing price
          </span>
        </div>
      );

    case "ROC":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1">
            <FormulaFraction
              numerator={
                <>
                  (P<sub>t</sub> - P<sub>t-{n}</sub>)
                </>
              }
              denominator={
                <>
                  P<sub>t-{n}</sub>
                </>
              }
              lineWidth="w-20"
            />
            <span>× 100</span>
          </div>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>t</sub> : Closing price
          </span>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>t-{n}</sub> : Price {n} days ago
          </span>
        </div>
      );

    case "VMA":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (V<sub>1</sub> + V<sub>2</sub> + ... + V<sub>{n}</sub>)
              </>
            }
            denominator={<>{n}</>}
            lineWidth="w-full"
          />
          <span className="text-xs text-muted-foreground text-center">
            V : Traded volume
          </span>
        </div>
      );

    case "ATR":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (TR<sub>1</sub> + TR<sub>2</sub> + ... + TR<sub>{n}</sub>)
              </>
            }
            denominator={<>{n}</>}
            lineWidth="w-full"
          />
          <span className="text-xs text-muted-foreground text-center">
            TR = max(P<sub>h</sub> - P<sub>l</sub>, |P<sub>h</sub> - P
            <sub>t-1</sub>|, |P<sub>l</sub> - P<sub>t-1</sub>|)
          </span>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>h</sub> : High, P<sub>l</sub> : Low
          </span>
          <span className="text-xs text-muted-foreground text-center">
            P<sub>t-1</sub> : Previous close
          </span>
        </div>
      );

    default:
      return <span className="text-muted-foreground">N/A</span>;
  }
}

type ScaledValueFormulaProps = {
  metric: { type: StrategyMetric["type"]; period: number | string };
};

export function ScaledValueFormula({ metric }: ScaledValueFormulaProps) {
  const { type, period: n } = metric;

  switch (type) {
    case "SMA":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (P<sub>t</sub> - SMA<sub>{n}</sub>)
              </>
            }
            denominator={
              <>
                SMA<sub>{n}</sub>
              </>
            }
          />
          <span className="text-xs text-muted-foreground">
            P<sub>t</sub> : Closing price
          </span>
        </div>
      );

    case "ROC":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                ROC<sub>{n}</sub>
              </>
            }
            denominator="100"
            lineWidth="w-10"
          />
          <span className="text-xs text-muted-foreground">ROC is in %</span>
        </div>
      );

    case "VMA":
      return (
        <div className="flex flex-col items-center gap-2">
          <FormulaFraction
            numerator={
              <>
                (V<sub>t</sub> - VMA<sub>{n}</sub>)
              </>
            }
            denominator={
              <>
                VMA<sub>{n}</sub>
              </>
            }
          />
          <span className="text-xs text-muted-foreground text-center">
            V<sub>t</sub> : Last trading day volume
          </span>
        </div>
      );

    case "ATR":
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-1">
            <span>-</span>
            <FormulaFraction
              numerator={
                <>
                  ATR<sub>{n}</sub>
                </>
              }
              denominator={
                <>
                  P<sub>t</sub>
                </>
              }
              lineWidth="w-10"
            />
          </div>
          <span className="text-xs text-muted-foreground">
            P<sub>t</sub> : Closing price
          </span>
        </div>
      );

    default:
      return <span className="text-muted-foreground">N/A</span>;
  }
}

type RelativeScoreFormulaProps = {
  metric: StrategyMetric;
};

export function RelativeScoreFormula({ metric }: RelativeScoreFormulaProps) {
  const { type, period: n } = metric;

  return (
    <div className="flex flex-col items-center gap-2">
      <FormulaFraction
        numerator={
          <>
            {type}
            <sub>{n}</sub>
            <sup>S</sup> - {type}
            <sub>{n}</sub>
            <sup>Smin</sup>
          </>
        }
        denominator={
          <>
            {type}
            <sub>{n}</sub>
            <sup>Smax</sup> - {type}
            <sub>{n}</sub>
            <sup>Smin</sup>
          </>
        }
        lineWidth="w-full"
      />

      <div className="flex flex-col text-xs text-muted-foreground text-center">
        <span>
          {type}
          <sub>{n}</sub>
          <sup>Smin</sup> : Universe min
        </span>
        <span>
          {type}
          <sub>{n}</sub>
          <sup>Smax</sup> : Universe max
        </span>
      </div>
    </div>
  );
}
