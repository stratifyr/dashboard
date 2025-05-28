import {z} from "zod";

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
  suggestions: {
    type: "BUY" | "REPLACE"
    securityId: number
    symbol: string
    quantity: number
    ltp: string
  }[]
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
