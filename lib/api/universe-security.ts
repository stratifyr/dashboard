import { serverFetch } from "@/lib/api/utils/serverFetch";
import {
  UniverseSecurity,
  UniverseSecurityCreate,
  UniverseSecurityUpdate,
} from "@/lib/types/universe-security";

export async function postUniverseSecurity(
  payload: UniverseSecurityCreate,
): Promise<UniverseSecurity | null> {
  return await serverFetch(`/api/portfolio-service/universe-securities`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function patchUniverseSecurity(
  id: number,
  payload: UniverseSecurityUpdate,
): Promise<UniverseSecurity | null> {
  return await serverFetch(`/api/portfolio-service/universe-securities/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteUniverseSecurity(id: number): Promise<void | null> {
  return await serverFetch(`/api/portfolio-service/universe-securities/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
}
