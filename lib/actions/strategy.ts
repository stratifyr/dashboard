"use server";

import { revalidatePath } from "next/cache";

import { patchStrategy, postStrategy } from "@/lib/api/strategy";
import { StrategyCreateSchema } from "@/lib/types/strategy";
import { FormState } from "@/lib/types/form-state";

export async function createStrategy(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const strategyMetricsRaw = formData.getAll("strategyMetrics");
  const parsed = StrategyCreateSchema.safeParse({
    name: formData.get("name"),
    strategyMetrics: JSON.parse(`[${strategyMetricsRaw.join(",")}]`),
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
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

export async function updateStrategy(
  prevState: FormState,
  formData: FormData,
  strategyId: number,
  portfolioId?: number,
): Promise<FormState> {
  const strategyMetricsRaw = formData.getAll("strategyMetrics");
  const parsed = StrategyCreateSchema.safeParse({
    name: formData.get("name"),
    strategyMetrics: JSON.parse(`[${strategyMetricsRaw.join(",")}]`),
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  try {
    await patchStrategy(strategyId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  if (portfolioId) {
    revalidatePath(`/portfolios/${portfolioId}/holdings`);
    revalidatePath(`/portfolios/${portfolioId}/universe`);
  }

  return { success: true };
}
