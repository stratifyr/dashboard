'use server'

import { redirect } from 'next/navigation'
import {deletePortfolio, patchPortfolio, patchPortfolioSecurity, postPortfolio} from "@/lib/api/portfolio"
import {revalidatePath} from "next/cache";
import {
  Portfolio,
  PortfolioCreateSchema,
  PortfolioSecurity,
  PortfolioSecurityUpdateSchema,
  PortfolioUpdateSchema, UniverseSecurity
} from "@/lib/types/portfolio";
import {FormState} from "@/lib/types/form-state";

export async function createPortfolio(prevState: FormState, formData: FormData): Promise<FormState> {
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
      message: `Invalid params: ${parsed.error.errors
        .map((err) => `${err.path.join(".")}: ${err.message}`)
        .join(", ")}`,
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

  revalidatePath("/")
  redirect(`/portfolios/${portfolio?.id}/holdings`);
}

export async function updatePortfolio(prevState: FormState, formData: FormData, id: number, cashBalance: number): Promise<FormState> {
  const parsed = PortfolioUpdateSchema(cashBalance).safeParse({
    name: formData.get("name") ? formData.get("name") : undefined,
    universeId: formData.get("universeId") ? Number(formData.get("universeId")) : undefined,
    strategyId: formData.get("strategyId") ? Number(formData.get("strategyId")) : undefined,
    rebalanceInterval: formData.get("rebalanceInterval") ? Number(formData.get("rebalanceInterval")) : undefined,
    addFunds: formData.get("addFunds") ? Number(formData.get("addFunds")) : undefined,
    withdrawFunds: formData.get("withdrawFunds") ? Number(formData.get("withdrawFunds")) : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message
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

export async function removePortfolio(prevState: FormState, formData: FormData, id: number): Promise<FormState> {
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

export async function updatePortfolioSecurity(
  prevState: FormState, formData: FormData, portfolioId: number,
  portfolioSecurity: PortfolioSecurity,
  cashBalance: number,
  action: "BUY" | "SELL" | "REPLACE",
  replacementSecurity?: UniverseSecurity,
  buyPrice?: number,
  sellPrice?: number): Promise<FormState> {

  const parsed = PortfolioSecurityUpdateSchema(portfolioSecurity, cashBalance, action, replacementSecurity, buyPrice, sellPrice).safeParse({
    replacementSecurityId: formData.get("replacementSecurityId") ? formData.get("replacementSecurityId") : undefined,
    fixedAllocation: formData.get("fixedAllocation") ? Number(formData.get("fixedAllocation")) : undefined,
    buyQty: formData.get("buyQty") ? Number(formData.get("buyQty")) : undefined,
    buyPrice: formData.get("buyPrice") ? Number(formData.get("buyPrice")) : undefined,
    sellQty: formData.get("sellQty") ? Number(formData.get("sellQty")) : undefined,
    sellPrice: formData.get("sellPrice") ? Number(formData.get("sellPrice")) : undefined,
    exitToCash: formData.get("exitToCash") ? Boolean(formData.get("exitToCash")) : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message
    };
  }

  try {
    await patchPortfolioSecurity(portfolioSecurity.id, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  revalidatePath(`/portfolios/${portfolioId}/holdings`);
  return { success: true };
}

