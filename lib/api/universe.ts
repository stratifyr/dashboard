import { serverFetch } from "@/lib/api/utils/serverFetch";
import { Universe, UniverseCreate, UniverseUpdate } from "@/lib/types/universe";

export async function getUniverses(): Promise<Universe[] | null> {
  return await serverFetch(
    "/api/portfolio-service/universes/basic?includeDefault=true",
    { method: "GET" },
  );
}

export async function postUniverse(
  payload: UniverseCreate,
): Promise<Universe | null> {
  return await serverFetch("/api/portfolio-service/universes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function patchUniverse(
  id: number,
  payload: UniverseUpdate,
): Promise<Universe | null> {
  return await serverFetch(`/api/portfolio-service/universes/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
