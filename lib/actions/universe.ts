'use server'

import {postUniverse} from "@/lib/api/universe";
import {UniverseCreateSchema} from "@/lib/types/universe";

export type FormState = {
  success?: boolean;
  message?: string;
} | undefined;

export async function createUniverse(prevState: FormState, formData: FormData): Promise<FormState> {
  const securityIdsRaw = formData.getAll("securityIds")
  const securityIds = securityIdsRaw.map(id => Number(id)).filter(id => !isNaN(id))

  const parsed = UniverseCreateSchema.safeParse({
    name: formData.get("name"),
    securityIds: securityIds,
  });

  if (!parsed.success) {
    return {
      message: `Invalid params: ${parsed.error.errors
        .map((err) => `${err.path.join(".")}: ${err.message}`)
        .join(", ")}`,
    };
  }

  try {
    await postUniverse(parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    }
  }

  return {success: true}
}

