import { z } from "zod";

export type UniverseSecurity = {
  id: number;
  universeId: number;
  securityId: number;
  symbol: string;
  industry: string;
  name: string;
  image: string;
  ltp: number;
  previousClose: number;
  zRank: number;
  zScore: number;
  quantity: number | null;
  averagePrice: number | null;
  exchange: "NSE" | "NASDAQ";
  currency: "INR" | "USD";
  forexRate: number;
  createdAt: string;
  updatedAt: string;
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
};

export type UniverseSecurityCreate = {
  universeId: number;
  securityId: number;
  quantity: number | null;
  averagePrice: number | null;
};

export type UniverseSecurityUpdate = {
  quantity?: number;
  averagePrice?: number;
  removeHolding?: boolean;
  buyQty?: number;
  buyPrice?: number;
  sellQty?: number;
  sellPrice?: number;
  exitPrice?: number;
  replacementId?: number;
  replacementQty?: number;
  replacementPrice?: number;
};

export const UniverseSecurityCreateSchema = z.object({
  universeId: z.number().positive({ message: "Please select an universe." }),
  securityId: z.number().positive({ message: "Please select a security." }),
});

export const EditUniverseSecuritySchema = z.object({
  quantity: z.number().min(1, { message: "Must be at least 1" }),
  averagePrice: z.number().positive({ message: "Please enter valid price" }),
});

export const BuyHoldingSchema = (
  cashBalance: number,
  ltp: number,
  prevClose: number,
) => {
  const maxUnits = Math.round(cashBalance / ltp);

  return z.object({
    buyQty: z
      .number()
      .min(1, { message: "Must be at least 1" })
      .max(maxUnits, { message: "Insufficient cash balance" }),
    buyPrice: z
      .number()
      .min(prevClose * 0.8, { message: `Must be within ±20% of ${prevClose}` })
      .max(prevClose * 1.2, { message: `Must be within ±20% of ${prevClose}` }),
  });
};

export const SellHoldingSchema = (prevClose: number, quantity: number) => {
  return z.object({
    sellQty: z
      .number()
      .min(1, { message: "Must be at least 1" })
      .max(quantity, { message: "Cannot be more than units currently held" }),
    sellPrice: z
      .number()
      .min(prevClose * 0.8, { message: `Must be within ±20% of ${prevClose}` })
      .max(prevClose * 1.2, { message: `Must be within ±20% of ${prevClose}` }),
  });
};

export const ReplaceHoldingSchema = (
  cashBalance: number,
  securityClosePrice: number,
  quantity: number,
  replacementClosePrice: number,
) => {
  return z
    .object({
      exitPrice: z
        .number()
        .min(securityClosePrice * 0.8, {
          message: `Must be within ±20% of ${securityClosePrice}`,
        })
        .max(securityClosePrice * 1.2, {
          message: `Must be within ±20% of ${securityClosePrice}`,
        }),
      replacementId: z.number(),
      replacementQty: z.number().min(1, { message: "Must be at least 1" }),
      replacementPrice: z
        .number()
        .min(replacementClosePrice * 0.8, {
          message: `Must be within ±20% of ${replacementClosePrice}`,
        })
        .max(replacementClosePrice * 1.2, {
          message: `Must be within ±20% of ${replacementClosePrice}`,
        }),
    })
    .superRefine((data, ctx) => {
      const { exitPrice, replacementQty, replacementPrice } = data;
      const maxQty = (exitPrice * quantity + cashBalance) / replacementPrice;

      if (replacementQty > maxQty) {
        ctx.addIssue({
          code: "custom",
          path: ["replacementQty"],
          message: "Insufficient cash balance",
        });
      }
    });
};
