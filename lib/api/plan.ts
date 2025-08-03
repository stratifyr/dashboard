import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Plan } from "@/lib/types/plan";

export async function getPlans(): Promise<Plan[] | null> {
  return await serverFetch("/api/account-service/plans", { method: "GET" });
}
