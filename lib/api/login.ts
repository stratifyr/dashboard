import { publicServerFetch } from "@/lib/api/utils/serverFetch";
import { Login } from "@/lib/types/login";

export async function loginWithCredentials(
  userName: string,
  password: string,
): Promise<string> {
  const res = await publicServerFetch<Login>("/api/account-service/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userName: userName,
      password: password,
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
