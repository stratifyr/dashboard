"use server";

import { revalidatePath } from "next/cache";

import {
  deleteMarketDataJob,
  postMarketDataJob,
} from "@/lib/api/market-data-jobs";

import { FormState } from "@/lib/types/form-state";

export async function createMarketDataJob(
  prevState: FormState,
  formData: FormData,
  job: string,
): Promise<FormState> {
  try {
    await postMarketDataJob({
      type: job,
    });
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/explore/data-jobs`, "layout");

  return { success: true };
}

export async function removeMarketDataJob(
  prevState: FormState,
  formData: FormData,
  marketDataJobId: number,
): Promise<FormState> {
  try {
    await deleteMarketDataJob(marketDataJobId);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/explore/data-jobs`, "layout");
  return { success: true };
}
