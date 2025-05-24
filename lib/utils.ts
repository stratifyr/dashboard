import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function asINR(value: number): string {
  return value.toLocaleString("en-IN");
}

export function formatVolume(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)} M`
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1)} K`
  }

  return value.toString()
}