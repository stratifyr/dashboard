import { z } from "zod";

export type Strategy = {
  id: number;
  portfolioId: number;
  name: string;
  rebalanceInterval: number;
  noOfHoldings: number;
  createdAt: string;
  updatedAt: string;

  strategyMetrics: StrategyMetric[];
};

export type StrategyMetric = {
  id: number;
  metricId: number;
  name: string;
  type: "SMA" | "EMA" | "RSI" | "ROC" | "VMA" | "ATR";
  period: number;
  indicator: "Trend" | "Momentum" | "Volume" | "Volatility";
  weight: number;
};

export type StrategyUpdate = {
  name?: string;
  rebalanceInterval?: number;
  noOfHoldings?: number;
  strategyMetrics?: {
    metricId: number;
    weight: number;
  }[];
};

export const StrategyUpdateSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters.").optional(),
  rebalanceInterval: z
    .number({ invalid_type_error: "Enter a valid number." })
    .min(2, "Must be greater than 1 (T+1 settlement).")
    .max(365, "Choose a value lesser than 365.")
    .optional(),
  noOfHoldings: z
    .number({ invalid_type_error: "Enter a valid number." })
    .min(1, "Strategy should have at least one stock.")
    .max(500, "Strategy should not have more than 500 stocks.")
    .optional(),
  strategyMetrics: z
    .array(
      z.object({
        metricId: z.number().int().positive(),
        weight: z
          .number()
          .min(1, "Weight must be between 1-100 %")
          .max(100, "Weight must be between 1-100 %"),
      }),
    )
    .refine(
      (metrics) => {
        const total = metrics.reduce((acc, m) => acc + m.weight, 0);
        return Math.round(total) === 100;
      },
      {
        message: "Weights must sum to 100",
        path: ["strategyMetrics"],
      },
    ),
});
