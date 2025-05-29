import {z} from "zod";
import {asINR} from "@/lib/utils";

export type Portfolio = {
  id: number
  userId: number
  universeId: number
  strategyId: number
  name: string
  rebalanceInterval: number
  noOfHoldings: number
  initialInvestment: string
  cashFlows: string
  cashBalance: string
  holdingsInvestedAmount: string
  holdingsMarketValue: string
  profitLoss: string
  createdAt: string
  updatedAt: string
  universe: {
    name: string
    noOfSecurities: number
  }
  strategy: {
    name: string
    metrics: {
      id: number
      metricId: number
      name: string
      type: "SMA" | "EMA" | "RSI" | "ROC" | "VMA" | "ATR"
      period: number
      indicator: "Trend" | "Momentum" | "Volume" | "Volatility"
      weight: string
    }[]
  }
  portfolioSecurities: PortfolioSecurity[]
}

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
  fixedAllocation: string
  idealAllocation: string
  currentAllocation: string
  invested: string
  marketValue: string
  profitLoss: string
  zScore: string
  zRank: number
  marketData: {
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

export type PortfolioUniverse = {
  universeId: number
  strategyId: number
  userId: number
  name: string
  createdAt: string
  updatedAt: string
  universeSecurities: UniverseSecurity[]
}

export type UniverseSecurity = {
  id: number
  securityId: number
  status: string
  isin: string
  symbol: string
  industry: string
  name: string
  image: string
  ltp: string
  zScore: string
  zRank: number
  marketData: {
    date: string
    open: string
    close: string
    high: string
    low: string
    volume: number
    metrics: {
      id: number
      name: string
      type: string
      weight: string
      value: string
      normalizedValue: string
      zNormalizedValue: string
    }[]
  }
}

export type PortfolioCreate = {
  name: string
  universeId: number
  strategyId: number
  rebalanceInterval: number
  noOfHoldings: number
  initialInvestment: number
}

export const PortfolioCreateSchema = z.object({
  name: z.string()
    .min(3, { message: "Name must be at least 3 characters." }),
  universeId: z.number()
    .min(1, { message: "Please select a universe." }),
  strategyId: z.number()
    .min(1, { message: "Please select a strategy." }),
  rebalanceInterval: z.number()
    .min(2, { message: "Must be greater than 1 (T+1 settlement)." })
    .max(365, { message: "Choose a value lesser than 365" }),
  noOfHoldings: z.number()
    .min(1, { message: "Portfolio should have at least one stock." })
    .max(500, { message: "Portfolio should not have more than 500 stocks." }),
  initialInvestment: z.number()
    .positive({ message: "Initial investment must be a positive number." }),
});

export type PortfolioUpdate = {
  name?: string
  universeId?: number
  strategyId?: number
  rebalanceInterval?: number
  addFunds?: number
  withdrawFunds?: number
}

export const PortfolioUpdateSchema = (cashBalance: number) => z
  .object({
    name: z.string()
      .min(3, { message: "Name must be at least 3 characters." })
      .optional(),
    universeId: z.number()
      .min(1, { message: "Please select a valid universe." })
      .optional(),
    strategyId: z.number()
      .min(1, { message: "Please select a valid strategy." })
      .optional(),
    rebalanceInterval: z.number()
      .min(2, { message: "Must be greater than 1 (T+1 settlement)." })
      .max(365, { message: "Choose a value less than 365." })
      .optional(),
    addFunds: z.number()
      .positive({ message: "Fund addition must be a positive value." })
      .optional(),
    withdrawFunds: z.number()
      .positive({ message: "Withdrawal must be a positive amount." })
      .max(cashBalance, { message: "Insufficient cash balance." })
      .optional(),
  })
  .refine(
    (data) =>
      data.name ||
      data.universeId ||
      data.strategyId ||
      data.rebalanceInterval ||
      data.addFunds ||
      data.withdrawFunds,
    {
      message: "No updates detected.",
    }
  );

export type PortfolioSecurityUpdate = {
  replacementSecurityId?: number
  fixedAllocation?: number
  buyQty?: number
  buyPrice?: number
  sellQty?: number
  sellPrice?: number
  exitToCash?: boolean
}

export const PortfolioSecurityUpdateSchema = (
  portfolioSecurity: PortfolioSecurity,
  cashBalance: number,
  action: "BUY" | "SELL" | "REPLACE",
  replacementSecurity?: UniverseSecurity,
  buyPrice?: number,
  sellPrice?: number) => {

  let minUnits: number = 1
  let maxUnits: number
  let closePrice: number = Number(portfolioSecurity.marketData.close)
  let upperBound: number = Number(portfolioSecurity.ltp)*1.2
  let lowerBound: number = Number(portfolioSecurity.ltp)*0.8

  switch (action){
    case "BUY":
      maxUnits = Math.floor(cashBalance / Number(buyPrice || portfolioSecurity.ltp))
      break
    case "SELL":
      maxUnits = portfolioSecurity.quantity
      break
    case "REPLACE":
      minUnits = 1
      maxUnits = Math.floor((cashBalance + Number(sellPrice || portfolioSecurity.ltp)) / Number(buyPrice || replacementSecurity?.ltp))
      upperBound = Number(replacementSecurity?.ltp)*1.2
      lowerBound = Number(replacementSecurity?.ltp)*0.8
  }

  return z.object({
    replacementSecurityId: z.number()
      .min(1, {message: "Please select a security."})
      .optional(),
    fixedAllocation: z.number()
      .min(1, {message: "Allocation must be at-least 1 %"})
      .max(100, {message: "Allocation cannot exceed 100 %"})
      .optional(),
    buyQty: z.number()
      .min(1, { message: "Must be at least 1 unit" })
      .max(maxUnits, { message: "Insufficient cash balance." })
      .optional(),
    buyPrice: z.number()
      .positive({ message: "Should be a positive number." })
      .refine((val) => val >= lowerBound && val <= upperBound, {
        message: `Must be within ±20% of ₹${asINR(closePrice)}.`,
      })
      .optional(),
    sellQty: z
      .number()
      .min(1, { message: "Must be at least 1 unit" })
      .max(maxUnits, {
        message: "Must be less than to the units currently held",
      })
      .optional(),
    sellPrice: z
      .number()
      .positive({ message: "Should be a positive number." })
      .refine((val) => val >= lowerBound && val <= upperBound, {
        message: `Must be within ±20% of ₹${asINR(closePrice)}.`,
      })
      .optional(),
    exitToCash: z.boolean().optional(),
  })
    .refine(
      (data) =>
        data.replacementSecurityId ||
        data.fixedAllocation ||
        data.buyQty ||
        data.buyPrice ||
        data.sellQty ||
        data.sellPrice ||
        data.exitToCash,
      {
        message: "No updates detected.",
      }
    );
}