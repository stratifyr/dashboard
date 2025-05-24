import {serverFetch} from "@/lib/api/serverFetch";

export type Universe = {
  id: number
  userId: number
  name: string
  createdAt: string
  updatedAt: string

  universeSecurities: {
    id: number
    securityId: number
    status: string
    isin: string
    symbol: string
    industry: string
    name: string
    image: string
    ltp: string
  }[]
}

type UniverseCreate = {
  name: string
  securityIds: number[]
}

export async function getUniverses(): Promise<Universe[]> {
  return await serverFetch("/api/portfolio-service/universes", {method:"GET"})
}

export async function createUniverse(payload: UniverseCreate): Promise<Universe> {
  return await serverFetch("/api/portfolio-service/universes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
}