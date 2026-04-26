import { serverFetch, serverFetchFile } from "@/lib/api/utils/serverFetch";

import { BackTest, BackTestCreate } from "@/lib/types/backtest";

export async function postBackTest(
  payload: BackTestCreate,
): Promise<BackTest | null> {
  return await serverFetch("/api/portfolio-service/back-tests", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function postBackTestPDF(
  payload: BackTestCreate,
): Promise<ArrayBuffer | null> {
  return serverFetchFile("/api/portfolio-service/back-tests/pdf", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}
