import {serverFetch} from "@/lib/api/serverFetch";

export type User = {
  id: number;
  name: string;
  userName: string
}

export async function getUser(): Promise<User> {
  return await serverFetch("/api/account-service/me", {method: "GET"})
}