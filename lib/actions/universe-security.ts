"use server";

import { revalidatePath } from "next/cache";

import { FormState } from "@/lib/types/form-state";
import {
  deleteUniverseSecurity,
  patchUniverseSecurity,
  postUniverseSecurity,
} from "@/lib/api/universe-security";
import {
  BuyHoldingSchema,
  EditUniverseSecuritySchema,
  ReplaceHoldingSchema,
  SellHoldingSchema,
} from "@/lib/types/universe-security";

export async function createUniverseSecurity(
  prevState: FormState,
  formData: FormData,
  universeId: number,
  securityId: number,
  quantity: number | null,
  averagePrice: number | null,
): Promise<FormState> {
  try {
    await postUniverseSecurity({
      universeId: universeId,
      securityId: securityId,
      quantity: quantity,
      averagePrice: averagePrice,
    });
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");

  return { success: true };
}

export async function buyHolding(
  prevState: FormState,
  formData: FormData,
  universeSecurityId: number,
  cashBalance: number,
  ltp: number,
  prevClose: number,
): Promise<FormState> {
  const parsed = BuyHoldingSchema(cashBalance, ltp, prevClose).safeParse({
    buyQty: formData.get("buyQty") ? Number(formData.get("buyQty")) : undefined,
    buyPrice: formData.get("buyPrice")
      ? Number(formData.get("buyPrice"))
      : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  try {
    await patchUniverseSecurity(universeSecurityId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");
  return { success: true };
}

export async function editUniverseSecurity(
  prevState: FormState,
  formData: FormData,
  universeSecurityId: number,
): Promise<FormState> {
  const parsed = EditUniverseSecuritySchema.safeParse({
    quantity: formData.get("quantity")
      ? Number(formData.get("quantity"))
      : undefined,
    averagePrice: formData.get("averagePrice")
      ? Number(formData.get("averagePrice"))
      : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  try {
    await patchUniverseSecurity(universeSecurityId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");
  return { success: true };
}

export async function sellHolding(
  prevState: FormState,
  formData: FormData,
  universeSecurityId: number,
  prevClose: number,
  quantity: number,
): Promise<FormState> {
  const parsed = SellHoldingSchema(prevClose, quantity).safeParse({
    sellQty: formData.get("sellQty")
      ? Number(formData.get("sellQty"))
      : undefined,
    sellPrice: formData.get("sellPrice")
      ? Number(formData.get("sellPrice"))
      : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  try {
    await patchUniverseSecurity(universeSecurityId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");
  return { success: true };
}

export async function replaceHolding(
  prevState: FormState,
  formData: FormData,
  universeSecurityId: number,
  replacementId: number,
  cashBalance: number,
  securityClosePrice: number,
  quantity: number,
  replacementClosePrice: number,
): Promise<FormState> {
  const parsed = ReplaceHoldingSchema(
    cashBalance,
    securityClosePrice,
    quantity,
    replacementClosePrice,
  ).safeParse({
    exitPrice: formData.get("exitPrice")
      ? Number(formData.get("exitPrice"))
      : undefined,
    replacementId: replacementId,
    replacementQty: formData.get("replacementQty")
      ? Number(formData.get("replacementQty"))
      : undefined,
    replacementPrice: formData.get("replacementPrice")
      ? Number(formData.get("replacementPrice"))
      : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  try {
    await patchUniverseSecurity(universeSecurityId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");
  return { success: true };
}

export async function removeHolding(
  prevState: FormState,
  formData: FormData,
  id: number,
): Promise<FormState> {
  try {
    await patchUniverseSecurity(id, { removeHolding: true });
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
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
