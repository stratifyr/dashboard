import {serverFetch} from "@/lib/api/serverFetch";

export type Portfolio = {
  id: number
  userId: number
  universeId: number
  strategyId: number
  name: string
  rebalanceInterval: number
  noOfHoldings: number
  cash: string
  invested: string
  marketValue: string
  pl: string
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
      type: string
      period: number
      indicator: "Trend" | "Momentum" | "Volume" | "Volatility"
      weight: string
    }[]
  }
  portfolioSecurities: {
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
      volume: bigint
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
  }[]
}

export type PortfolioCreate = {
  name: string
  universeId: number
  strategyId: number
  rebalanceInterval: number
  cash: number
  noOfHoldings: number
}

export async function getPortfolios(): Promise<Portfolio[]> {
  return await serverFetch("/api/portfolio-service/portfolios", {method: "GET"})
}

export async function createPortfolio(payload: PortfolioCreate): Promise<Portfolio> {
  return await serverFetch("/api/portfolio-service/portfolios", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
}