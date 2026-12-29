"use client";

import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { parseYYYYMMDD } from "@/lib/utils";

type DateRangeDisplayProps = {
  startDate: string;
  endDate: string;
};

export function DateRangeDisplay({
  startDate,
  endDate,
}: DateRangeDisplayProps) {
  const start = parseYYYYMMDD(startDate);
  const end = parseYYYYMMDD(endDate);

  return (
    <div className="flex flex-row items-center gap-2 text-xs font-medium sm:text-sm">
      <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
      <span className="whitespace-nowrap">
        {format(start, "MMM dd, y")}{" "}
        <span className="text-muted-foreground px-1">-</span>{" "}
        {format(end, "MMM dd, y")}
      </span>
    </div>
  );
}
