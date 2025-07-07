"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  loginAsPlayUser,
  loginWithCredentials,
  resetPassword,
} from "@/lib/api/login";
import { getPortfolios } from "@/lib/api/portfolio";
import { Portfolio } from "@/lib/types/portfolio";
import { LoginSchema, ResetPasswordSchema } from "@/lib/types/login";

export type FormState =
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
    username: formData.get("username"),
    password: formData.get("password"),
    playUser: formData.get("playUser") == "true",
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const { username, password, playUser } = parsed.data;

  let portfolios: Portfolio[] | null = [];

  try {
    let token: string;

    if (playUser) {
      token = await loginAsPlayUser();
    } else {
      token = await loginWithCredentials(username || "", password || "");
    }

    const cookieStore = await cookies();

    cookieStore.set("token", token, {
      httpOnly: true,
      secure: false, // consider setting to true in production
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

  if (portfolios && portfolios.length > 0) {
    redirect(`/portfolios/treemap`);
  }

  redirect("/explore/securities");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("token");

  redirect("/login");
}

export async function resetUserPassword(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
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
