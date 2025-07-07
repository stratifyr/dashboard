import { useState, useEffect } from "react";
import { VisibilityState } from "@tanstack/react-table";

export function useColumnVisibility(
  tableName: string,
  hiddenColumns: VisibilityState,
) {
  const keyName = `${tableName}-cols-visibility`;

  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    () => {
      if (typeof window !== "undefined") {
        const savedVisibility = localStorage.getItem(keyName);
        return savedVisibility
          ? { ...hiddenColumns, ...JSON.parse(savedVisibility) }
          : hiddenColumns;
      }
      return hiddenColumns;
    },
  );

  useEffect(() => {
    localStorage.setItem(keyName, JSON.stringify(columnVisibility));
  }, [columnVisibility, keyName]);

  return [columnVisibility, setColumnVisibility] as const;
}
