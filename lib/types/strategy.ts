import {z} from "zod";

export type Strategy = {
  id: number
  userId: number
  name: string
  createdAt: string
  updatedAt: string

  strategyMetrics: {
    id: number
    metricId: number
    weight: number
  }[]
}

export type StrategyCreate = {
  name: string
  strategyMetrics: {
    metricId: number
    weight: number
  }[]
}

export const StrategyCreateSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters."),
  strategyMetrics: z.array(
    z.object({
      metricId: z.number().int().positive(),
      weight: z.number().min(0).max(100),
    })
  ).refine(metrics => {
    const total = metrics.reduce((acc, m) => acc + m.weight, 0);
    console.log("Sum of weights:", total);
    return Math.ceil(total) === 100;
  }, {
    message: "Weights must sum to 100",
    path: ["strategyMetrics"]
  })
});