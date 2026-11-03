"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  loginAsPlayUser,
  loginUsingAuthProvider,
  loginWithCredentials,
} from "@/lib/api/login";
import { LoginSchema } from "@/lib/types/login";
import { FormState } from "@/lib/types/form-state";

export async function login(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const playUser = formData.get("playUser") === "true";

  try {
    let token: string;

    if (playUser) {
      token = await loginAsPlayUser();
    } else {
      const parsed = LoginSchema.safeParse({
        username: formData.get("username")?.toString() || "",
        password: formData.get("password")?.toString() || "",
      });

      if (!parsed.success) {
        return {
          message: parsed.error.errors[0].message,
        };
      }

      token = await loginWithCredentials(
        parsed.data.username,
        parsed.data.password,
      );
    }

    const cookieStore = await cookies();

    cookieStore.set("token", token, {
      httpOnly: true,
      secure: true,
      maxAge: playUser ? 30 * 60 : 60 * 60 * 24,
      path: "/",
      sameSite: "lax",
    });
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  redirect("/portfolios/treemap");
}

export async function loginWithAuthProvider(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const provider = formData.get("provider");

  if (typeof provider !== "string" || provider.length === 0) {
    return { message: "Missing or invalid auth provider" };
  }

  const params: Record<string, string> = {};

  for (const [key, value] of formData.entries()) {
    if (key.startsWith("params.") && typeof value === "string") {
      params[key.replace("params.", "")] = value;
    }
  }

  try {
    const token = await loginUsingAuthProvider(provider, params);

    const cookieStore = await cookies();

    cookieStore.set("token", token, {
      httpOnly: true,
      secure: true,
      maxAge: 60 * 60 * 24,
      path: "/",
      sameSite: "lax",
    });
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  return { redirect: "/portfolios/treemap" };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("token");

  redirect("/login");
}
