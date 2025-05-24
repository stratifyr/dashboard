'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import {createPortfolio, Portfolio} from "@/lib/api/porfolio/portfolio"
import {revalidatePath} from "next/cache";

const schema = z.object({
  name: z.string()
    .min(3, { message: "Name must be at least 3 characters." }),
  universeId: z.number()
    .min(1, { message: "Please select a universe." }),
  strategyId: z.number()
    .min(1, { message: "Please select a strategy." }),
  rebalanceInterval: z.number()
    .min(2, { message: "Must be greater than 1 (T+1 settlement)." })
    .max(365, { message: "Choose a value lesser than 365" }),
  cash: z.number()
    .positive({ message: "Cash must be a positive number." }),
  noOfHoldings: z.number()
    .min(1, { message: "Portfolio should have at least one stock." })
    .max(500, { message: "Portfolio should not have more than 500 stocks." }),
});

export type FormState = {
  message?: string;
} | undefined;

export async function portfolioAction(prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = schema.safeParse({
    name: formData.get("name"),
    universeId: Number(formData.get("universeId")),
    strategyId: Number(formData.get("strategyId")),
    rebalanceInterval: Number(formData.get("rebalanceInterval")),
    cash: Number(formData.get("cash")),
    noOfHoldings: Number(formData.get("noOfHoldings")),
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
    portfolio = await createPortfolio(parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath("/")
  redirect(`/portfolios/${portfolio.id}/holdings`);
}

