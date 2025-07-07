"use server";

import { revalidatePath } from "next/cache";

import { patchUniverse, postUniverse } from "@/lib/api/universe";
import {
  UniverseCreateSchema,
  UniverseUpdateSchema,
} from "@/lib/types/universe";
import { FormState } from "@/lib/types/form-state";

export async function createUniverse(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const securityIdsRaw = formData.getAll("securityIds");
  const securityIds = securityIdsRaw
    .map((id) => Number(id))
    .filter((id) => !isNaN(id));

  const parsed = UniverseCreateSchema.safeParse({
    name: formData.get("name"),
    securityIds: securityIds,
  });

  if (!parsed.success) {
    return { message: parsed.error.errors[0].message };
  }

  try {
    await postUniverse(parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  return { success: true };
}

export async function editUniverse(
  prevState: FormState,
  formData: FormData,
  id: number,
): Promise<FormState> {
  const parsed = UniverseUpdateSchema.safeParse({
    name: formData.get("name"),
  });

  if (!parsed.success) {
    return { message: parsed.error.errors[0].message };
  }

  try {
    await patchUniverse(id, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  revalidatePath(`/portfolios`, "layout");

  return { success: true };
}
