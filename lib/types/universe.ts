import { z } from "zod";

export type Universe = {
  id: number;
  portfolioId: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type UniverseUpdate = {
  name: string;
};

export const UniverseUpdateSchema = z.object({
  name: z
    .string()
    .min(3, { message: "Name must be at least 3 characters." })
    .regex(/^[a-zA-Z0-9 +_-]+$/, {
      message: "Name must not contain special symbols.",
    }),
});
