export type Metric = {
  id: number;
  name: string;
  type: "SMA" | "ROC" | "VMA" | "ATR" | "PTH";
  period: number;
  indicator: "Trend" | "Momentum" | "Volume" | "Volatility";
};

export const METRIC_RANGES = ["1M", "3M", "6M", "YTD", "1Y", "Max"] as const;

export type MetricRange = (typeof METRIC_RANGES)[number];
