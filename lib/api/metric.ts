import { cache } from "react";

import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Metric } from "@/lib/types/metric";

export const getMetrics = cache(async (): Promise<Metric[] | null> => {
  return await serverFetch("/metrics?page=1&perPage=1000", { method: "GET" });
});
