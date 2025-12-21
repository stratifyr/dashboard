import { serverFetch } from "@/lib/api/utils/serverFetch";
import { UserBroker, UserBrokerCreate } from "@/lib/types/user-broker";

export async function postUserBroker(
  payload: UserBrokerCreate,
): Promise<UserBroker | null> {
  return await serverFetch("/api/account-service/user-brokers", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
