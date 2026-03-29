import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Login, ResetPassword } from "@/lib/types/login";

export async function loginWithCredentials(
  userName?: string,
  password?: string,
  email?: string,
  otp?: string,
): Promise<string> {
  const resp = await fetch(
    `${process.env.API_HOST}/api/account-service/login`,
    {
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
    },
  );

  if (!resp.ok) {
    const res: { error: { message: string } } = await resp.json();

    throw new Error(res.error.message);
  }

  const res: { data: Login } = await resp.json();

  return res.data.token;
}

export async function loginUsingAuthProvider(
  provider: string,
  providerParams: Record<string, string>,
): Promise<string> {
  const resp = await fetch(
    `${process.env.API_HOST}/api/account-service/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        authProvider: provider.toUpperCase(),
        authProviderParams: providerParams,
      }),
    },
  );

  if (!resp.ok) {
    const res: { error: { message: string } } = await resp.json();

    throw new Error(res.error.message);
  }

  const res: { data: Login } = await resp.json();

  return res.data.token;
}

export async function loginAsPlayUser(): Promise<string> {
  const resp = await fetch(
    `${process.env.API_HOST}/api/account-service/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        playUser: true,
      }),
    },
  );

  if (!resp.ok) {
    const res: { error: { message: string } } = await resp.json();

    throw new Error(res.error.message);
  }

  const res: { data: Login } = await resp.json();

  return res.data.token;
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
