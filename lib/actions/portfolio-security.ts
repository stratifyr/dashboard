"use server";

import { revalidatePath } from "next/cache";

import {
  deletePortfolioSecurity,
  patchPortfolioSecurity,
  postPortfolioSecurity,
} from "@/lib/api/portfolio-security";
import {
  BuyPortfolioSecuritySchema,
  EditPortfolioSecuritySchema,
  ReplacePortfolioSecuritySchema,
  SellPortfolioSecuritySchema,
} from "@/lib/types/portfolio-security";
import { FormState } from "@/lib/types/form-state";

export async function createPortfolioSecurity(
  prevState: FormState,
  formData: FormData,
  portfolioId: number,
  securityId: number,
): Promise<FormState> {
  try {
    await postPortfolioSecurity({
      portfolioId: portfolioId,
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

export async function buyPortfolioSecurity(
  prevState: FormState,
  formData: FormData,
  portfolioSecurityId: number,
  cashBalance: number,
  ltp: number,
  prevClose: number,
): Promise<FormState> {
  const parsed = BuyPortfolioSecuritySchema(
    cashBalance,
    ltp,
    prevClose,
  ).safeParse({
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
    await patchPortfolioSecurity(portfolioSecurityId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");
  return { success: true };
}

export async function editPortfolioSecurity(
  prevState: FormState,
  formData: FormData,
  portfolioSecurityId: number,
): Promise<FormState> {
  const parsed = EditPortfolioSecuritySchema.safeParse({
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
    await patchPortfolioSecurity(portfolioSecurityId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");
  return { success: true };
}

export async function sellPortfolioSecurity(
  prevState: FormState,
  formData: FormData,
  portfolioSecurityId: number,
  prevClose: number,
  quantity: number,
  exit?: boolean,
): Promise<FormState> {
  const parsed = SellPortfolioSecuritySchema(prevClose, quantity).safeParse({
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
    await patchPortfolioSecurity(portfolioSecurityId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  if (exit == true) {
    try {
      await deletePortfolioSecurity(portfolioSecurityId);
    } catch (error) {
      return {
        message:
          error instanceof Error ? error.message : "something went wrong!",
      };
    }
  }

  revalidatePath(`/portfolios`, "layout");
  return { success: true };
}

export async function replacePortfolioSecurity(
  prevState: FormState,
  formData: FormData,
  portfolioSecurityId: number,
  replacementId: number,
  cashBalance: number,
  securityClosePrice: number,
  quantity: number,
  replacementClosePrice: number,
): Promise<FormState> {
  const parsed = ReplacePortfolioSecuritySchema(
    cashBalance,
    securityClosePrice,
    quantity,
    replacementClosePrice,
  ).safeParse({
    exitPrice: formData.get("exitPrice")
      ? Number(formData.get("exitPrice"))
      : undefined,
    replacementSecurityId: replacementId,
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
    await patchPortfolioSecurity(portfolioSecurityId, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");
  return { success: true };
}

export async function removePortfolioSecurity(
  prevState: FormState,
  formData: FormData,
  portfolioSecurityId: number,
): Promise<FormState> {
  try {
    await deletePortfolioSecurity(portfolioSecurityId);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");
  return { success: true };
}
