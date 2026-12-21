"use client";

import { useSyncExternalStore } from "react";

export type Breakpoint = "base" | "lg" | "xl";

const BREAKPOINT_QUERIES = {
  lg: "(min-width: 1024px)",
  xl: "(min-width: 1280px)",
} as const;

function getBreakpoint(): Breakpoint {
  if (window.matchMedia(BREAKPOINT_QUERIES.xl).matches) {
    return "xl";
  }

  if (window.matchMedia(BREAKPOINT_QUERIES.lg).matches) {
    return "lg";
  }

  return "base";
}

function subscribe(onStoreChange: () => void) {
  const lgQuery = window.matchMedia(BREAKPOINT_QUERIES.lg);
  const xlQuery = window.matchMedia(BREAKPOINT_QUERIES.xl);

  lgQuery.addEventListener("change", onStoreChange);
  xlQuery.addEventListener("change", onStoreChange);

  return () => {
    lgQuery.removeEventListener("change", onStoreChange);
    xlQuery.removeEventListener("change", onStoreChange);
  };
}

function getServerBreakpoint(): Breakpoint {
  return "xl";
}

export function useBreakpoint() {
  return useSyncExternalStore(subscribe, getBreakpoint, getServerBreakpoint);
}
