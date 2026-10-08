import { Signup, SignupCreate } from "@/lib/types/signup";

export async function signup(payload: SignupCreate): Promise<string> {
  const resp = await fetch(
    `${process.env.API_HOST}/api/account-service/signup`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  if (!resp.ok) {
    const res: { error: { message: string } } = await resp.json();

    throw new Error(res.error.message);
  }

  const res: { data: Signup } = await resp.json();

  return res.data.token;
}

export async function requestEmailVerificationOtp(
  email: string,
): Promise<void> {
  const resp = await fetch(
    `${process.env.API_HOST}/api/account-service/otp/email-verification`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    },
  );

  if (!resp.ok) {
    const res: { error?: { message?: string } } = await resp.json();

    throw new Error(
      res.error?.message || "Something went wrong! Please try again later.",
    );
  }
}
