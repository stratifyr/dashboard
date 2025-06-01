'use server'

import {FormState} from "@/lib/types/form-state";
import {revalidatePath} from "next/cache";
import {deleteUniverseSecurity, postUniverseSecurity} from "@/lib/api/universe-security";

export async function createUniverseSecurity(prevState: FormState, formData: FormData, universeId: number, securityId: number, portfolioId?: number): Promise<FormState> {
  try {
    await postUniverseSecurity({universeId: universeId, securityId: securityId});
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  if (portfolioId) {
    revalidatePath(`/portfolios/${portfolioId}/holdings`)
    revalidatePath(`/portfolios/${portfolioId}/universe`)
  }

  return { success: true };
}

export async function removeUniverseSecurity(prevState: FormState, formData: FormData, id: number, portfolioId?: number): Promise<FormState> {
  try {
    await deleteUniverseSecurity(id);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  if (portfolioId) {
    revalidatePath(`/portfolios/${portfolioId}/holdings`)
    revalidatePath(`/portfolios/${portfolioId}/universe`)
  }

  return { success: true };
}