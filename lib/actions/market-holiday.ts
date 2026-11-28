"use server";

import { revalidatePath } from "next/cache";

import {
  deleteMarketHoliday,
  patchMarketHoliday,
  postMarketHoliday,
} from "@/lib/api/market-holidays";

import { FormState } from "@/lib/types/form-state";
import {
  MarketHolidayCreateSchema,
  MarketHolidayUpdateSchema,
} from "@/lib/types/market-holidays";

export async function createMarketHoliday(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = MarketHolidayCreateSchema.safeParse({
    exchange: formData.get("exchange"),
    date: formData.get("date"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { message: parsed.error.errors[0].message };
  }

  try {
    await postMarketHoliday(parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  revalidatePath(`/explore/holidays`, "layout");

  return { success: true };
}

export async function updateMarketHoliday(
  prevState: FormState,
  formData: FormData,
  holidayId: number,
): Promise<FormState> {
  const parsed = MarketHolidayUpdateSchema.safeParse({
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { message: parsed.error.errors[0].message };
  }

  try {
    await patchMarketHoliday(holidayId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  revalidatePath(`/explore/holidays`, "layout");

  return { success: true };
}

export async function removeMarketHoliday(
  prevState: FormState,
  formData: FormData,
  holidayId: number,
): Promise<FormState> {
  try {
    await deleteMarketHoliday(holidayId);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  revalidatePath(`/explore/holidays`, "layout");
  return { success: true };
}
