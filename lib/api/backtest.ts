import { startOfDay } from "date-fns";

import { serverFetch, serverFetchFile } from "@/lib/api/utils/serverFetch";

import { BackTest, BackTestCreate } from "@/lib/types/backtest";
import { Portfolio } from "@/lib/types/portfolio";
import { formatDate, parseYYYYMMDD } from "@/lib/utils";

export function getBacktestBounds() {
  const today = startOfDay(new Date());
  const oneYearAgo = startOfDay(new Date());
  oneYearAgo.setFullYear(today.getFullYear() - 1);
  const threeYearsAgo = startOfDay(new Date());
  threeYearsAgo.setFullYear(today.getFullYear() - 3);

  return { today, oneYearAgo, threeYearsAgo };
}

export function isValidBacktestRange(
  startDate: Date | undefined,
  endDate: Date | undefined,
): boolean {
  if (!startDate || !endDate) return false;
  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return false;

  const { today, threeYearsAgo } = getBacktestBounds();

  return (
    startDate >= threeYearsAgo &&
    endDate <= today &&
    startDate <= endDate
  );
}

export function parseBacktestParams(
  start?: string,
  end?: string,
): { startDate: Date; endDate: Date } | null {
  const startDate = start ? parseYYYYMMDD(start) : undefined;
  const endDate = end ? parseYYYYMMDD(end) : undefined;

  if (!isValidBacktestRange(startDate, endDate)) return null;

  return { startDate: startDate as Date, endDate: endDate as Date };
}

export function buildBacktestPayload(
  portfolio: Portfolio,
  startDate: Date,
  endDate: Date,
): BackTestCreate {
  return {
    portfolioId: portfolio.id,
    buffer:
      (portfolio.strategy?.rebalanceInterval ?? 0) > 5
        ? 0
        : (portfolio.strategy?.noOfHoldings ?? 0),
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
  };
}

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
