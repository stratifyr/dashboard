import { publicServerFetch, serverFetch } from "@/lib/api/utils/serverFetch";
import { Login, ResetPassword } from "@/lib/types/login";

export async function loginWithCredentials(
  userName?: string,
  password?: string,
  email?: string,
  otp?: string,
): Promise<string> {
  const res = await publicServerFetch<Login>("/api/account-service/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userName: userName,
      password: password,
      email: email,
      otp: otp,
    }),
  });

  if (!res) {
    throw new Error("something went wrong!");
  }

  return res.token;
}

export async function loginUsingAuthProvider(
  provider: string,
  providerParams: Record<string, string>,
): Promise<string> {
  const res = await publicServerFetch<Login>("/api/account-service/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      authProvider: provider.toUpperCase(),
      authProviderParams: providerParams,
    }),
  });

  if (!res) {
    throw new Error("something went wrong!");
  }

  return res.token;
}

export async function loginAsPlayUser(): Promise<string> {
  const res = await publicServerFetch<Login>("/api/account-service/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      playUser: true,
    }),
  });

  if (!res) {
    throw new Error("something went wrong!");
  }

  return res.token;
}

export async function requestLoginOtp(email: string): Promise<void> {
  await publicServerFetch("/api/account-service/otp/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(
  payload: ResetPassword,
): Promise<void | null> {
  return await serverFetch("/api/account-service/reset-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
