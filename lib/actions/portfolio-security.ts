'use server'

import {FormState} from "@/lib/types/form-state";
import {
  BuyPortfolioSecuritySchema, EditPortfolioSecuritySchema,
  PortfolioSecurity, PortfolioSecurityCreateSchema, ReplacePortfolioSecuritySchema,
  SellPortfolioSecuritySchema
} from "@/lib/types/portfolio-security";
import {deletePortfolioSecurity, patchPortfolioSecurity, postPortfolioSecurity} from "@/lib/api/portfolio-security";
import {revalidatePath} from "next/cache";
import {Portfolio} from "@/lib/types/portfolio";
import {UniverseSecurity} from "@/lib/types/portfolio-universe";

export async function createPortfolioSecurity(prevState: FormState, formData: FormData, portfolio: Portfolio, security: UniverseSecurity): Promise<FormState> {
  try {
    await postPortfolioSecurity({portfolioId: portfolio.id, securityId: security.securityId});
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios/${portfolio.id}/holdings`);
  return { success: true };
}

export async function buyPortfolioSecurity(prevState: FormState, formData: FormData, portfolio: Portfolio, security: PortfolioSecurity): Promise<FormState> {
  const parsed = BuyPortfolioSecuritySchema(portfolio, security).safeParse({
    buyQty: formData.get("buyQty") ? Number(formData.get("buyQty")) : undefined,
    buyPrice: formData.get("buyPrice") ? Number(formData.get("buyPrice")) : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message
    };
  }

  try {
    await patchPortfolioSecurity(security.id, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  revalidatePath(`/portfolios/${portfolio.id}/holdings`);
  return { success: true };
}

export async function editPortfolioSecurity(prevState: FormState, formData: FormData, portfolio: Portfolio, security: PortfolioSecurity): Promise<FormState> {
  const parsed = EditPortfolioSecuritySchema.safeParse({
    quantity: formData.get("quantity") ? Number(formData.get("quantity")) : undefined,
    averagePrice: formData.get("averagePrice") ? Number(formData.get("averagePrice")) : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message
    };
  }

  try {
    await patchPortfolioSecurity(security.id, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  revalidatePath(`/portfolios/${portfolio.id}/holdings`);
  return { success: true };
}

export async function sellPortfolioSecurity(prevState: FormState, formData: FormData, portfolio: Portfolio, security: PortfolioSecurity): Promise<FormState> {
  const parsed = SellPortfolioSecuritySchema(security).safeParse({
    sellQty: formData.get("sellQty") ? Number(formData.get("sellQty")) : undefined,
    sellPrice: formData.get("sellPrice") ? Number(formData.get("sellPrice")) : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message
    };
  }

  try {
    await patchPortfolioSecurity(security.id, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  revalidatePath(`/portfolios/${portfolio.id}/holdings`);
  return { success: true };
}

export async function replacePortfolioSecurity(prevState: FormState, formData: FormData, portfolio: Portfolio, security: PortfolioSecurity, replacement: UniverseSecurity): Promise<FormState> {
  const parsed = ReplacePortfolioSecuritySchema(portfolio, security, replacement).safeParse({
    exitPrice: formData.get("exitPrice") ? Number(formData.get("exitPrice")) : undefined,
    replacementSecurityId: replacement.securityId,
    replacementQty: formData.get("replacementQty") ? Number(formData.get("replacementQty")) : undefined,
    replacementPrice: formData.get("replacementPrice") ? Number(formData.get("replacementPrice")) : undefined,
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message
    };
  }

  try {
    await patchPortfolioSecurity(security.id, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  revalidatePath(`/portfolios/${portfolio.id}/holdings`);
  return { success: true };
}

export async function removePortfolioSecurity(prevState: FormState, formData: FormData, portfolio: Portfolio, security: PortfolioSecurity): Promise<FormState> {
  try {
    await deletePortfolioSecurity(security.id);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong!",
    };
  }

  revalidatePath(`/portfolios/${portfolio.id}/holdings`);
  return { success: true };
}