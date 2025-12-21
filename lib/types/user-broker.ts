import { z } from "zod";

export type UserBroker = {
  id: number;
  broker: "Zerodha" | "AngelOne";
  redirectURL: string;
  token?: string;
  tokenExpiry?: string;
  createdAt: string;
  updatedAt: string;
};

export type UserBrokerCreate = {
  userId: number;
  broker: "Zerodha" | "AngelOne";
  params: Record<string, string>;
};

export const UserBrokerCreateSchema = z.object({
  userId: z.number(),
  broker: z.string(),
  params: z.record(z.string()),
});
