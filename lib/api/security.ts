import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Security } from "@/lib/types/security";

export async function getSecurities(): Promise<Security[] | null> {
  return await serverFetch(
    "/api/security-service/securities?page=1&perPage=1000",
    { method: "GET" },
  );
}
