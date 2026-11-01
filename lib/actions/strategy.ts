"use server";

import { revalidatePath } from "next/cache";

import { patchStrategy } from "@/lib/api/strategy";
import { FormState } from "@/lib/types/form-state";
import { StrategyUpdateSchema } from "@/lib/types/strategy";

function toOptionalNumber(value: FormDataEntryValue | null) {
  return value === null || value === "" ? undefined : Number(value);
}

export async function updateStrategy(
  prevState: FormState,
  formData: FormData,
  strategyId: number,
  portfolioId?: number,
): Promise<FormState> {
  const strategyMetricsRaw = formData.getAll("strategyMetrics");
  const rebalanceIntervalRaw = formData.get("rebalanceInterval");
  const noOfHoldingsRaw = formData.get("noOfHoldings");

  let strategyMetrics: unknown;
  try {
    strategyMetrics = JSON.parse(`[${strategyMetricsRaw.join(",")}]`);
  } catch {
    return { message: "Invalid strategy metrics format" };
  }

  const parsed = StrategyUpdateSchema.safeParse({
    name: formData.get("name"),
    rebalanceInterval: toOptionalNumber(rebalanceIntervalRaw),
    noOfHoldings: toOptionalNumber(noOfHoldingsRaw),
    strategyMetrics,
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
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  if (portfolioId) {
    revalidatePath(`/portfolios/${portfolioId}/holdings`);
    revalidatePath(`/portfolios/${portfolioId}/universe`);
    revalidatePath(`/portfolios/${portfolioId}/strategy`);
  }

  return { success: true };
}
