import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Metric } from "@/lib/types/metric";

export async function getMetrics(): Promise<Metric[] | null> {
  return await serverFetch(
    "/api/security-service/metrics?page=1&perPage=1000",
    { method: "GET" },
  );
}
