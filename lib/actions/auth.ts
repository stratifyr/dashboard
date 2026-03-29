"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  loginAsPlayUser,
  loginUsingAuthProvider,
  loginWithCredentials,
  resetPassword,
} from "@/lib/api/login";
import { getPortfolios } from "@/lib/api/portfolio";
import { Portfolio } from "@/lib/types/portfolio";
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
    playUser: formData.get("playUser") == "true",
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  const { username, password, email, otp, playUser } = parsed.data;

  let portfolios: Portfolio[] | null = [];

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

    portfolios = await getPortfolios();
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }

  if (portfolios) {
    if (portfolios.length == 1) {
      redirect(`/portfolios/${portfolios[0].id}/treemap`);
    } else {
      redirect(`/portfolios/treemap`);
    }
  }

  redirect("/explore/securities");
}

export async function loginWithAuthProvider(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const provider = formData.get("provider") as string;

  const params: Record<string, string> = {};

  for (const [key, value] of formData.entries()) {
    if (key.startsWith("params.") && typeof value === "string") {
      params[key.replace("params.", "")] = value;
    }
  }

  let portfolios: Portfolio[] | null = [];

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

    portfolios = await getPortfolios();
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  if (portfolios) {
    if (portfolios.length == 1) {
      return { redirect: `/portfolios/${portfolios[0].id}/treemap` };
    } else {
      return { redirect: `/portfolios/treemap` };
    }
  }

  return { redirect: "/explore/securities" };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("token");

  redirect("/login");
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

    redirect("/login");
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "something went wrong!",
    };
  }
}
