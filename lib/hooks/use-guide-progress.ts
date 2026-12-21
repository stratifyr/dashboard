"use client";

import { useEffect, useState } from "react";

import { usePathname } from "next/navigation";

import type { GuideStep } from "@/components/(dashboard)/guide-card";

function readProgress(storageKey: string, steps: GuideStep[]): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(storageKey);

    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (key): key is string =>
        typeof key === "string" && steps.some((step) => step.key === key),
    );
  } catch {
    return [];
  }
}

export function useGuideProgress(steps: GuideStep[], storageKey: string) {
  const pathname = usePathname();
  const [visited, setVisited] = useState<string[]>(() =>
    readProgress(storageKey, steps),
  );

  useEffect(() => {
    const currentStep = steps.find((step) =>
      pathname.startsWith(step.matchPath),
    );

    if (!currentStep || visited.includes(currentStep.key)) {
      return;
    }

    const next = [...visited, currentStep.key];
    setVisited(next);

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Ignore storage failures (private mode, quota, ...).
    }
  }, [pathname, steps, visited, storageKey]);

  return visited;
}
