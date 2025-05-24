'use server'

import {postStrategy} from "@/lib/api/strategy";
import {StrategyCreateSchema} from "@/lib/types/strategy";

export type FormState = {
  success?: boolean;
  message?: string;
} | undefined;

export async function createStrategy(prevState: FormState, formData: FormData): Promise<FormState> {
  const strategyMetricsRaw = formData.getAll("strategyMetrics");
  const parsed = StrategyCreateSchema.safeParse({
    name: formData.get("name"),
    strategyMetrics: JSON.parse(`[${strategyMetricsRaw.join(",")}]`),
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message
    };
  }

  try {
    await postStrategy(parsed.data);
    return { success: true };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }
}
