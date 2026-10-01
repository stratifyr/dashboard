import { z } from "zod";

export type MarketHoliday = {
  id: number;
  date: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type MarketHolidayCreate = {
  date: string;
  description: string;
};

export type MarketHolidayUpdate = {
  description: string;
};

export const MarketHolidayCreateSchema = z.object({
  date: z.string().min(1, { message: "Date is required." }),
  description: z.string().min(1, { message: "Description is required." }),
});

export const MarketHolidayUpdateSchema = z.object({
  description: z.string().min(1, { message: "Description is required." }),
});
