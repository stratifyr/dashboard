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

export type StrategyUpdate = {
  name?: string
  strategyMetrics?: {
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
    return Math.round(total) === 100;
  }, {
    message: "Weights must sum to 100",
    path: ["strategyMetrics"]
  })
});

export const StrategyUpdateSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters.").optional(),
  strategyMetrics: z.array(
    z.object({
      metricId: z.number().int().positive(),
      weight: z.number().min(0).max(100),
    })
  ).refine(metrics => {
    const total = metrics.reduce((acc, m) => acc + m.weight, 0);
    return Math.round(total) === 100;
  }, {
    message: "Weights must sum to 100",
    path: ["strategyMetrics"]
  }).optional()
});