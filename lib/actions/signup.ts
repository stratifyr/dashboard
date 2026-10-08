"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { requestEmailVerificationOtp, signup } from "@/lib/api/signup";
import { FormState } from "@/lib/types/form-state";
import { SignupSchema } from "@/lib/types/signup";

export async function signupUser(
  prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = SignupSchema.safeParse({
    name: formData.get("name"),
    userName: formData.get("userName"),
    password: formData.get("password"),
    email: formData.get("email"),
    otp: formData.get("otp"),
  });

  if (!parsed.success) {
    return {
      message: parsed.error.errors[0].message,
    };
  }

  try {
    const token = await signup(parsed.data);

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

  redirect("/explore/securities");
}

export async function sendEmailVerificationOtp(
  email: string,
): Promise<FormState> {
  try {
    await requestEmailVerificationOtp(email);

    return { success: true, message: "OTP sent successfully" };
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}
