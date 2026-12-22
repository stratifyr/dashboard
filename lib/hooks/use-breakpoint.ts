"use client";

import { useSyncExternalStore } from "react";

export type Breakpoint = "base" | "sm" | "md" | "lg" | "xl";

const BREAKPOINT_QUERIES = {
  sm: "(min-width: 640px)",
  md: "(min-width: 768px)",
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

  if (window.matchMedia(BREAKPOINT_QUERIES.md).matches) {
    return "md";
  }

  if (window.matchMedia(BREAKPOINT_QUERIES.sm).matches) {
    return "sm";
  }

  return "base";
}

function subscribe(onStoreChange: () => void) {
  const queries = Object.values(BREAKPOINT_QUERIES).map((query) =>
    window.matchMedia(query),
  );

  queries.forEach((query) => query.addEventListener("change", onStoreChange));

  return () => {
    queries.forEach((query) =>
      query.removeEventListener("change", onStoreChange),
    );
  };
}

function getServerBreakpoint(): Breakpoint {
  return "xl";
}

export function useBreakpoint() {
  return useSyncExternalStore(subscribe, getBreakpoint, getServerBreakpoint);
}
