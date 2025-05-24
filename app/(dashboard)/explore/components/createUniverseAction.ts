'use server'

import { z } from 'zod'
import {createUniverse} from "@/lib/api/universe/universe";

const schema = z.object({
  name: z.string()
    .min(3, {message: "Name must be at least 3 characters."}),
  securityIds: z.array(z.number()
    .min(1, {message: "Please select a valid security"})),
})

export type FormState = {
  success?: boolean;
  message?: string;
} | undefined;

export async function universeAction(prevState: FormState, formData: FormData): Promise<FormState> {
  const securityIdsRaw = formData.getAll("securityIds")
  const securityIds = securityIdsRaw.map(id => Number(id)).filter(id => !isNaN(id))

  const parsed = schema.safeParse({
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
    await createUniverse(parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    }
  }

  return {success: true}
}

