import {serverFetch} from "@/lib/api/utils/serverFetch";
import {Universe, UniverseCreate} from "@/lib/types/universe";

export async function getUniverses(): Promise<Universe[] | null> {
  return await serverFetch("/api/portfolio-service/universes", {method:"GET"})
}

export async function postUniverse(payload: UniverseCreate): Promise<Universe | null> {
  return await serverFetch("/api/portfolio-service/universes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
}