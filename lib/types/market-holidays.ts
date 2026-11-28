import { z } from "zod";

export type MarketHoliday = {
  id: number;
  exchange: "NSE" | "NASDAQ";
  date: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type MarketHolidayCreate = {
  exchange: "NSE" | "NASDAQ";
  date: string;
  description: string;
};

export type MarketHolidayUpdate = {
  description: string;
};

export const MarketHolidayCreateSchema = z.object({
  exchange: z.enum(["NSE", "NASDAQ"], {
    message: "Exchange is required.",
  }),
  date: z.string().min(1, { message: "Date is required." }),
  description: z.string().min(1, { message: "Description is required." }),
});

export const MarketHolidayUpdateSchema = z.object({
  description: z.string().min(1, { message: "Description is required." }),
});
