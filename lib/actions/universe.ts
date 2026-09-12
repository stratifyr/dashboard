"use server";

import { revalidatePath } from "next/cache";

import { patchUniverse } from "@/lib/api/universe";
import { UniverseUpdateSchema } from "@/lib/types/universe";
import { FormState } from "@/lib/types/form-state";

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
