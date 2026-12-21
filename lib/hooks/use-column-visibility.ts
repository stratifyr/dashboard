import { useEffect, useState } from "react";

import { VisibilityState } from "@tanstack/react-table";

function readVisibility(
  keyName: string,
  defaults: VisibilityState,
): VisibilityState {
  if (typeof window !== "undefined") {
    try {
      const savedVisibility = localStorage.getItem(keyName);
      if (!savedVisibility) {
        return defaults;
      }
      const parsed: unknown = JSON.parse(savedVisibility);
      if (
        parsed !== null &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        return { ...defaults, ...(parsed as VisibilityState) };
      }
      return defaults;
    } catch {
      return defaults;
    }
  }
  return defaults;
}

export function useColumnVisibility(
  tableName: string,
  hiddenColumns: VisibilityState,
  persist = true,
) {
  const keyName = `${tableName}-cols-visibility`;

  const [state, setState] = useState(() => ({
    key: keyName,
    visibility: persist
      ? readVisibility(keyName, hiddenColumns)
      : hiddenColumns,
  }));

  let current = state;

  // Re-initialize when the storage key changes (e.g. responsive breakpoints).
  if (state.key !== keyName) {
    current = {
      key: keyName,
      visibility: persist
        ? readVisibility(keyName, hiddenColumns)
        : hiddenColumns,
    };
    setState(current);
  }

  useEffect(() => {
    if (!persist) {
      return;
    }
    try {
      localStorage.setItem(keyName, JSON.stringify(current.visibility));
    } catch {}
  }, [persist, keyName, current.visibility]);

  const setColumnVisibility = (
    updater:
      VisibilityState | ((prevVisibility: VisibilityState) => VisibilityState),
  ) => {
    setState((prev) => {
      const base = prev.key === keyName ? prev.visibility : current.visibility;
      return {
        key: keyName,
        visibility: typeof updater === "function" ? updater(base) : updater,
      };
    });
  };

  return [current.visibility, setColumnVisibility] as const;
}
