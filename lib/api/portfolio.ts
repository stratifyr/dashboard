import { cache } from "react";

import { serverFetch } from "@/lib/api/utils/serverFetch";
import {
  Portfolio,
  PortfolioCreate,
  PortfolioUpdate,
} from "@/lib/types/portfolio";

export const getPortfolios = cache(async (): Promise<Portfolio[] | null> => {
  return await serverFetch("/portfolios", {
    method: "GET",
  });
});

export const getPortfolioByID = cache(
  async (id: number): Promise<Portfolio | null> => {
    return await serverFetch(`/portfolios/${id}`, {
      method: "GET",
    });
  },
);

export async function postPortfolio(
  payload: PortfolioCreate,
): Promise<Portfolio | null> {
  return await serverFetch("/portfolios", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function patchPortfolio(
  id: number,
  payload: PortfolioUpdate,
): Promise<Portfolio | null> {
  return await serverFetch(`/portfolios/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function deletePortfolio(id: number): Promise<void | null> {
  return await serverFetch(`/portfolios/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
}
