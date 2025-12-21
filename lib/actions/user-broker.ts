"use server";

import { postUserBroker } from "@/lib/api/user-broker";
import { UserBrokerCreate } from "@/lib/types/user-broker";
import { FormState } from "@/lib/types/form-state";

export async function createUserBroker(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const userId = Number(formData.get("userId"));
    const broker = formData.get("broker") as UserBrokerCreate["broker"];

    const params: Record<string, string> = {};

    for (const [key, value] of formData.entries()) {
      if (key.startsWith("params.") && typeof value === "string") {
        params[key.replace("params.", "")] = value;
      }
    }

    const payload: UserBrokerCreate = {
      userId,
      broker,
      params,
    };

    await postUserBroker(payload);

    return { redirect: "/portfolios/holdings" };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}
