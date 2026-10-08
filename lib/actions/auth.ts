"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  loginAsPlayUser,
  loginUsingAuthProvider,
  loginWithCredentials,
  requestLoginOtp,
  resetPassword,
} from "@/lib/api/login";
import { LoginSchema, ResetPasswordSchema } from "@/lib/types/login";
import { FormState } from "@/lib/types/form-state";

export type formState =
  | {
      errors?: {
        username?: string[];
        password?: string[];
        oldPassword?: string[];
        newPassword?: string[];
        confirmPassword?: string[];
      };
      message?: string;
    }
  | undefined;

export async function login(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = LoginSchema.safeParse({
    username: formData.get("username")?.toString() || "",
    password: formData.get("password")?.toString() || "",
    email: formData.get("email")?.toString() || "",
    otp: formData.get("otp")?.toString() || "",
    playUser: formData.get("playUser") === "true",
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  const { username, password, email, otp, playUser } = parsed.data;

  try {
    let token: string;

    if (playUser) {
      token = await loginAsPlayUser();
    } else {
      token = await loginWithCredentials(username, password, email, otp);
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

export async function sendLoginOtp(email: string): Promise<FormState> {
  try {
    await requestLoginOtp(email);

    return { success: true, message: "OTP sent successfully" };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function resetUserPassword(
  prevState: formState,
  formData: FormData,
): Promise<formState> {
  const parsed = ResetPasswordSchema.safeParse({
    oldPassword: formData.get("oldPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  try {
    await resetPassword(parsed.data);

    const cookieStore = await cookies();
    cookieStore.delete("token");
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  redirect("/login");
}
