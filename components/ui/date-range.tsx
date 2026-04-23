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
    <div className="flex flex-row items-center gap-2 text-sm font-semibold">
      <CalendarIcon size={20} className="text-muted-foreground" />
      <>
        {format(start, "MMMM dd, y")} - {format(end, "MMMM dd, y")}
      </>
    </div>
  );
}
