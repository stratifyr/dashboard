import {serverFetch} from "@/lib/api/utils/serverFetch";
import {
  Portfolio,
  PortfolioCreate,
  PortfolioSecurity,
  PortfolioSecurityUpdate,
  PortfolioUpdate
} from "@/lib/types/portfolio";

export async function getPortfolios(): Promise<Portfolio[] | null> {
  return await serverFetch("/api/portfolio-service/portfolios", {method: "GET"})
}

export async function getPortfolioByID(id: number): Promise<Portfolio | null> {
  return await serverFetch(`/api/portfolio-service/portfolios/${id}`, {method: "GET"})
}

export async function postPortfolio(payload: PortfolioCreate): Promise<Portfolio | null> {
  return await serverFetch("/api/portfolio-service/portfolios", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
}

export async function patchPortfolio(id: number, payload: PortfolioUpdate): Promise<Portfolio | null> {
  return await serverFetch(`/api/portfolio-service/portfolios/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
}

export async function deletePortfolio(id: number): Promise<void | null> {
  return await serverFetch(`/api/portfolio-service/portfolios/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json"
    }
  })
}

export async function patchPortfolioSecurity(id: number, payload: PortfolioSecurityUpdate): Promise<PortfolioSecurity | null> {
  return await serverFetch(`/api/portfolio-service/portfolio-securities/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
}