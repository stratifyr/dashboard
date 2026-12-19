import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Index } from "@/lib/types";

export async function getIndices(): Promise<Index[] | null> {
  return await serverFetch("/indices", { method: "GET" });
}
