import { serverFetch } from "@/lib/api/utils/serverFetch";
import { User } from "@/lib/types/user";

export async function getUser(): Promise<User | null> {
  return await serverFetch("/me", { method: "GET" });
}
