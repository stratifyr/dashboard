'use server'

import { redirect } from 'next/navigation'
import {postPortfolio} from "@/lib/api/portfolio"
import {revalidatePath} from "next/cache";
import {Portfolio, PortfolioCreateSchema} from "@/lib/types/portfolio";


export type FormState = {
  message?: string;
} | undefined;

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
  redirect(`/portfolios/${portfolio.id}/holdings`);
}

