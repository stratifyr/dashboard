import { useEffect,useState } from "react";

import { VisibilityState } from "@tanstack/react-table";

export function useColumnVisibility(
  tableName: string,
  hiddenColumns: VisibilityState,
) {
  const keyName = `${tableName}-cols-visibility`;

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    () => {
      if (typeof window !== "undefined") {
        try {
          const savedVisibility = localStorage.getItem(keyName);
          if (!savedVisibility) {
            return hiddenColumns;
          }
          const parsed: unknown = JSON.parse(savedVisibility);
          if (
            parsed !== null &&
            typeof parsed === "object" &&
            !Array.isArray(parsed)
          ) {
            return { ...hiddenColumns, ...(parsed as VisibilityState) };
          }
          return hiddenColumns;
        } catch {
          return hiddenColumns;
        }
      }
      return hiddenColumns;
    },
  );

  useEffect(() => {
    try {
      localStorage.setItem(keyName, JSON.stringify(columnVisibility));
    } catch {}
  }, [columnVisibility, keyName]);

  return [columnVisibility, setColumnVisibility] as const;
}
