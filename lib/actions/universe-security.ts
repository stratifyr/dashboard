"use server";

import { revalidatePath } from "next/cache";

import { FormState } from "@/lib/types/form-state";
import {
  deleteUniverseSecurity,
  postUniverseSecurity,
} from "@/lib/api/universe-security";

export async function createUniverseSecurity(
  prevState: FormState,
  formData: FormData,
  universeId: number,
  securityId: number,
): Promise<FormState> {
  try {
    await postUniverseSecurity({
      universeId: universeId,
      securityId: securityId,
    });
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");

  return { success: true };
}

export async function removeUniverseSecurity(
  prevState: FormState,
  formData: FormData,
  id: number,
): Promise<FormState> {
  try {
    await deleteUniverseSecurity(id);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");

  return { success: true };
}
