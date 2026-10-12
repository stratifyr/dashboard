import { publicServerFetch } from "@/lib/api/utils/serverFetch";
import { Signup, SignupCreate } from "@/lib/types/signup";

export async function signup(payload: SignupCreate): Promise<string> {
  const res = await publicServerFetch<Signup>("/api/account-service/signup", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res) {
    throw new Error("something went wrong!");
  }

  return res.token;
}

export async function requestEmailVerificationOtp(
  email: string,
): Promise<void> {
  await publicServerFetch("/api/account-service/otp/email-verification", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });
}
