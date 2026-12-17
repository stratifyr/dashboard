import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  differenceInYears,
  differenceInMonths,
  differenceInDays,
} from "date-fns";

import { PortfolioHolding } from "@/lib/types/portfolio";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function asINR(value: number): string {
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

const inrFormatters = new Map<string, Intl.NumberFormat>();
const usdFormatters = new Map<string, Intl.NumberFormat>();

export function formatCurrency(value: number, currency: "USD" | "INR"): string {
  return currency === "USD"
    ? formatUSD(value, { maximumFractionDigits: 2 })
    : formatINR(value, { maximumFractionDigits: 2 });
}

export function formatINR(
  value: number,
  opts?: Omit<Intl.NumberFormatOptions, "style" | "currency">,
): string {
  const key = JSON.stringify(opts ?? {});
  let formatter = inrFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      ...opts,
    });
    inrFormatters.set(key, formatter);
  }
  return formatter.format(value);
}

export function formatUSD(
  value: number,
  opts?: Omit<Intl.NumberFormatOptions, "style" | "currency">,
): string {
  const key = JSON.stringify(opts ?? {});

  let formatter = usdFormatters.get(key);

  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      ...opts,
    });

    usdFormatters.set(key, formatter);
  }

  return formatter.format(value);
}

export function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function formatVolume(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)} M`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)} K`;
  }

  return value.toString();
}

export function formattedDuration(startDate: string) {
  const now = new Date();
  const start = new Date(startDate);

  const years = differenceInYears(now, start);
  const months = differenceInMonths(now, start) % 12;
  const days = differenceInDays(now, start) % 30;

  const parts = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  if (days > 0 || parts.length === 0)
    parts.push(`${days} ${days === 1 ? "day" : "days"}`);

  return parts.join(", ");
}

export function normalizeIndustryKey(name: string) {
  return name
    .replace(/&/g, "And")
    .replace(/[^a-zA-Z0-9]/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");
}

export function groupByIndustry(
  data: PortfolioHolding[],
): { name: string; allocation: number }[] {
  const map = new Map<string, number>();
  for (const s of data) {
    const allocation = Number(s.marketValue * s.forexRate || 0);
    const key = s.industry || "Unknown";
    map.set(key, (map.get(key) || 0) + allocation);
  }
  return Array.from(map.entries())
    .map(([name, allocation]) => ({ name, allocation }))
    .sort((a, b) => b.allocation - a.allocation);
}

export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function parseYYYYMMDD(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function getBacktestHref(portfolioId: number) {
  const today = new Date();
  const oneYearAgo = new Date(
    today.getFullYear() - 1,
    today.getMonth(),
    today.getDate(),
  );

  return `/portfolios/${portfolioId}/backtest?start=${formatDate(oneYearAgo)}&end=${formatDate(today)}`;
}

export function asPL(pl: number): string {
  const sign = pl > 0 ? "+" : pl < 0 ? "-" : "";
  const value = Math.abs(pl).toFixed(2);
  return `${sign}${value} %`;
}

export function formatLongDate(value: string | number) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatShortDate(value: string | number) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getDurationLabel(start: Date, end: Date) {
  const years = differenceInYears(end, start);
  const months = differenceInMonths(end, start) % 12;

  if (years > 0 && months > 0) {
    return `${years} Year${years > 1 ? "s" : ""} ${months} Month${months > 1 ? "s" : ""}`;
  }

  if (years > 0) {
    return `${years} Year${years > 1 ? "s" : ""}`;
  }

  return `${months} Month${months !== 1 ? "s" : ""}`;
}

export function getPctChange(ltp: number, prevClose: number) {
  return ((ltp - prevClose) / prevClose) * 100;
}

export function getHoldingsTodayPL(holdings: PortfolioHolding[] = []) {
  return holdings.reduce(
    (acc, holding) => {
      const forexRate = Number(holding.forexRate) || 1;
      const quantity = Number(holding.quantity) || 0;
      const ltp = Number(holding.ltp) || 0;
      const previousClose = Number(holding.previousClose) || 0;

      return {
        todayPl: acc.todayPl + (ltp - previousClose) * quantity * forexRate,
        previousValue: acc.previousValue + previousClose * quantity * forexRate,
      };
    },
    { todayPl: 0, previousValue: 0 },
  );
}
