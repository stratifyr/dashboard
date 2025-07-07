import { z } from "zod";

export type Universe = {
  id: number;
  userId: number;
  name: string;
  createdAt: string;
  updatedAt: string;

  universeSecurities: {
    id: number;
    securityId: number;
    status: string;
    isin: string;
    symbol: string;
    industry: string;
    name: string;
    image: string;
    ltp: string;
  }[];
};

export type UniverseCreate = {
  name: string;
  securityIds: number[];
};

export type UniverseUpdate = {
  name: string;
};

export const UniverseCreateSchema = z.object({
  name: z.string().min(3, { message: "Name must be at least 3 characters." }),
  securityIds: z.array(
    z.number().min(1, { message: "Please select a valid security" }),
  ),
});

export const UniverseUpdateSchema = z.object({
  name: z
    .string()
    .min(3, { message: "Name must be at least 3 characters." })
    .regex(/^[a-zA-Z0-9 +_-]+$/, {
      message: "Name must not contain special symbols.",
    }),
});
