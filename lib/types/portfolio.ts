import { z } from "zod";

export type Portfolio = {
  id: number;
  userId: number;
  name: string;
  cashBalance: number;
  invested: number;
  marketValue: number;
  pl: number;
  createdAt: string;
  updatedAt: string;
  universe: {
    id: number;
    name: string;
    size: number;
  };
  strategy: {
    id: number;
    name: string;
    rebalanceInterval: number;
    noOfHoldings: number;
  };
  holdings: PortfolioHolding[];
};

export type PortfolioHolding = {
  universeSecurityId: number;
  securityId: number;
  symbol: string;
  industry: string;
  name: string;
  image: string;
  ltp: number;
  previousClose: number;
  zRank: number;
  zScore: number;
  quantity: number;
  averagePrice: number;
  idealAllocation: number;
  currentAllocation: number;
  invested: number;
  marketValue: number;
  pl: number;
  metrics?: {
    id: number;
    metricId: number;
    name: string;
    type: string;
    weight: number;
    value: number;
    normalizedValue: number;
    zNormalizedValue: number;
  }[];
  suggestions?: {
    type: "BUY" | "REPLACE";
    securityId: number;
    symbol: string;
    quantity: number;
    ltp: number;
  }[];
};

export type PortfolioCreate = {
  name: string;
  indexId: number;
  rebalanceInterval: number;
  noOfHoldings: number;
  cashBalance: number;
};

export const PortfolioCreateSchema = z.object({
  name: z.string().min(3, { message: "Name must be at least 3 characters." }),
  indexId: z.number().min(1, { message: "Please select a universe." }),
  rebalanceInterval: z
    .number()
    .min(2, { message: "Must be greater than 1 (T+1 settlement)." })
    .max(365, { message: "Choose a value lesser than 365" }),
  noOfHoldings: z
    .number()
    .min(1, { message: "Portfolio should have at least one stock." })
    .max(500, { message: "Portfolio should not have more than 500 stocks." }),
  cashBalance: z
    .number()
    .nonnegative({ message: "Cash balance must be a non-negative number." }),
});

export type PortfolioUpdate = {
  name?: string;
  cashBalance?: number;
  addFunds?: number;
  withdrawFunds?: number;
};

export const PortfolioUpdateSchema = (cashBalance: number) =>
  z.object({
    name: z
      .string()
      .min(3, { message: "Name must be at least 3 characters." })
      .optional(),
    cashBalance: z
      .number()
      .nonnegative({ message: "Must be valid amount" })
      .optional(),
    addFunds: z
      .number()
      .positive({ message: "Fund addition must be a positive value." })
      .optional(),
    withdrawFunds: z
      .number()
      .positive({ message: "Withdrawal must be a positive amount." })
      .max(cashBalance, { message: "Insufficient cash balance." })
      .optional(),
  });
