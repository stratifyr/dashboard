import {z} from "zod";
import {Portfolio} from "@/lib/types/portfolio";
import {UniverseSecurity} from "@/lib/types/portfolio-universe";

export type PortfolioSecurity = {
  id: number
  securityId: number
  isin: string
  symbol: string
  industry: string
  name: string
  image: string
  quantity: number
  averagePrice: string
  ltp: string
  previousClose: string
  fixedAllocation: string
  idealAllocation: string
  currentAllocation: string
  invested: string
  marketValue: string
  profitLoss: string
  zScore: string
  zRank: number
  marketData?: {
    date: string
    open: string
    close: string
    high: string
    low: string
    volume: number
    metrics: {
      name: string
      type: string
      weight: string
      value: string
      normalizedValue: string
      zNormalizedValue: string
    }[]
  }
  suggestions?: {
    type: "BUY" | "REPLACE"
    securityId: number
    symbol: string
    quantity: number
    ltp: string
  }[]
}

export type PortfolioSecurityCreate = {
  portfolioId: number
  securityId: number
}

export type PortfolioSecurityUpdate = {
  fixedAllocation?: number
  quantity?: number
  averagePrice?: number
  buyQty?: number
  buyPrice?: number
  sellQty?: number
  sellPrice?: number
  exitPrice?: number
  replacementSecurityId?: number
  replacementQty?: number
  replacementPrice?: number
}

export const PortfolioSecurityCreateSchema = z.object({
  portfolioId: z.number()
    .positive({ message: "Please select a portfolio." }),
  securityId: z.number()
    .positive({ message: "Please select a security." }),
});

export const EditPortfolioSecuritySchema =  z.object({
  quantity: z
    .number()
    .min(1, { message: "Must be at least 1" }),
  averagePrice: z
    .number()
    .positive({ message: "Please enter valid price" })
})

export const BuyPortfolioSecuritySchema = (portfolio: Portfolio, security: PortfolioSecurity) => {
  const closePrice = Number(security.marketData?.close)
  const maxUnits = Math.round(Number(portfolio.cashBalance)/Number(security.ltp))

  return z.object({
    buyQty: z
      .number()
      .min(1, { message: "Must be at least 1" })
      .max(maxUnits, { message: "Insufficient cash balance" }),
    buyPrice: z
      .number()
      .min(closePrice*0.8, { message: `Must be within ±20% of ${closePrice}` })
      .max(closePrice*1.2, { message: `Must be within ±20% of ${closePrice}` }),
  })
}

export const SellPortfolioSecuritySchema = (security: PortfolioSecurity) => {
  const closePrice = Number(security.marketData?.close)

  return z.object({
    sellQty: z
      .number()
      .min(1, { message: "Must be at least 1" })
      .max(security.quantity, { message: "Cannot be more than units currently held" }),
    sellPrice: z
      .number()
      .min(closePrice*0.8, { message: `Must be within ±20% of ${closePrice}` })
      .max(closePrice*1.2, { message: `Must be within ±20% of ${closePrice}` }),
  })
}

export const ReplacePortfolioSecuritySchema = (portfolio: Portfolio, security: PortfolioSecurity, replacement: UniverseSecurity) => {
  const cashBalance = Number(portfolio.cashBalance)
  const securityClosePrice = Number(security.marketData?.close);
  const replacementClosePrice = Number(replacement.marketData?.close);

  return z.object({
    exitPrice: z
      .number()
      .min(securityClosePrice * 0.8, { message: `Must be within ±20% of ${securityClosePrice}` })
      .max(securityClosePrice * 1.2, { message: `Must be within ±20% of ${securityClosePrice}` }),
    replacementSecurityId: z
      .number(),
    replacementQty: z
      .number()
      .min(1, { message: "Must be at least 1" }),
    replacementPrice: z
      .number()
      .min(replacementClosePrice * 0.8, { message: `Must be within ±20% of ${replacementClosePrice}` })
      .max(replacementClosePrice * 1.2, { message: `Must be within ±20% of ${replacementClosePrice}` }),
  }).superRefine((data, ctx) => {
    const { exitPrice, replacementQty, replacementPrice } = data;
    const maxQty = (exitPrice * security.quantity + cashBalance) / replacementPrice;

    if (replacementQty > maxQty) {
      ctx.addIssue({
        code: "custom",
        path: ["replacementQty"],
        message: "Insufficient cash balance",
      });
    }
  });
};
