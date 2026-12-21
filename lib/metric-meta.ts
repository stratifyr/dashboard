import {
  Droplet,
  Gauge,
  type LucideIcon,
  TrendingUp,
  TrendingUpDown,
} from "lucide-react";

export const METRIC_NAMES: Record<string, string> = {
  SMA: "Simple Moving Average",
  ROC: "Rate of Change",
  ATR: "Average True Range",
  VMA: "Volume Moving Average",
};

export const INTERPRETATIONS: Record<string, string> = {
  SMA: "Prices above the SMA indicate a bullish trend; prices below indicate a bearish trend.",
  ROC: "Positive values indicate upward momentum; negative values indicate downward momentum.",
  ATR: "Higher values indicate greater price volatility; lower values indicate relatively stable prices.",
  VMA: "Higher trading volume relative to its average indicates stronger market participation.",
};

export const INDICATOR_ICONS: Record<string, LucideIcon> = {
  Trend: TrendingUp,
  Momentum: Gauge,
  Volume: Droplet,
  Volatility: TrendingUpDown,
};
