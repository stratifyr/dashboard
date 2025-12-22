"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import {
  deletePortfolio,
  patchPortfolio,
  postPortfolio,
} from "@/lib/api/portfolio";
import {
  Portfolio,
  PortfolioCreateSchema,
  PortfolioUpdateSchema,
} from "@/lib/types/portfolio";
import { FormState } from "@/lib/types/form-state";

export async function createPortfolio(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = PortfolioCreateSchema.safeParse({
    name: formData.get("name"),
    universeId: Number(formData.get("universeId")),
    strategyId: Number(formData.get("strategyId")),
    rebalanceInterval: Number(formData.get("rebalanceInterval")),
    noOfHoldings: Number(formData.get("noOfHoldings")),
    initialInvestment: Number(formData.get("initialInvestment")),
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  let portfolio: Portfolio | null = null;

  try {
    portfolio = await postPortfolio(parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath("/");
  redirect(`/portfolios/${portfolio?.id}/universe`);
}

export async function updatePortfolio(
  prevState: FormState,
  formData: FormData,
  id: number,
  cashBalance: number,
): Promise<FormState> {
  const parsed = PortfolioUpdateSchema(cashBalance).safeParse({
    name: formData.get("name") ? formData.get("name") : undefined,
    universeId: formData.get("universeId")
      ? Number(formData.get("universeId"))
      : undefined,
    strategyId: formData.get("strategyId")
      ? Number(formData.get("strategyId"))
      : undefined,
    rebalanceInterval: formData.get("rebalanceInterval")
      ? Number(formData.get("rebalanceInterval"))
      : undefined,
    cashBalance: formData.get("cashBalance")
      ? Number(formData.get("cashBalance"))
      : undefined,
    addFunds: formData.get("addFunds")
      ? Number(formData.get("addFunds"))
      : undefined,
    withdrawFunds: formData.get("withdrawFunds")
      ? Number(formData.get("withdrawFunds"))
      : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  let portfolio: Portfolio | null = null;

  try {
    portfolio = await patchPortfolio(id, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  revalidatePath(`/portfolios/${portfolio?.id}/holdings`);
  return { success: true };
}

export async function removePortfolio(
  prevState: FormState,
  formData: FormData,
  id: number,
): Promise<FormState> {
  try {
    await deletePortfolio(id);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  revalidatePath("/");
  return { success: true };
}
