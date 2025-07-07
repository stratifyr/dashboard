import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  differenceInYears,
  differenceInMonths,
  differenceInDays,
} from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function asINR(value: number): string {
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function formatVolume(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)} M`;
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
