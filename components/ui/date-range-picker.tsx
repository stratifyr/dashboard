"use client";

import { useEffect, useMemo, useState } from "react";
import { subMonths } from "date-fns";
import { type DateRange } from "react-day-picker";
import { toast } from "sonner";

import { formatDate, parseYYYYMMDD } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Card } from "@/components/ui/card";
import { DateRangeDisplay } from "@/components/ui/date-range";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type DatePickerWithRangeProps = {
  startDate: string;
  endDate: string;
};

const MIN_RANGE_DAYS = 30;

export function DatePickerWithRange({
  startDate,
  endDate,
}: DatePickerWithRangeProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const today = new Date();
  const threeYearsAgo = new Date();
  threeYearsAgo.setFullYear(today.getFullYear() - 3);

  const start = useMemo(() => parseYYYYMMDD(startDate), [startDate]);
  const end = useMemo(() => parseYYYYMMDD(endDate), [endDate]);

  const [fromMonth, setFromMonth] = useState(start);
  const [toMonth, setToMonth] = useState(end);

  const [date, setDate] = useState<DateRange | undefined>({
    from: start,
    to: end,
  });

  useEffect(() => {
    setDate({ from: start, to: end });
    setFromMonth(start);
    setToMonth(end);
  }, [start, end]);

  const isValidRange = (from: Date, to: Date) => {
    const diff = (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= MIN_RANGE_DAYS;
  };

  const applyDates = (from?: Date, to?: Date) => {
    if (!from || !to) return;

    if (!isValidRange(from, to)) {
      toast.error("Date range must be at least 1 month");
      return;
    }

    const params = new URLSearchParams(searchParams.toString());
    params.set("start", formatDate(from));
    params.set("end", formatDate(to));

    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="w-60">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" className="px-2.5 font-normal">
            <DateRangeDisplay startDate={startDate} endDate={endDate} />
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-auto p-0" side="left" align="start">
          <Card className="w-full p-0 border-0 shadow-none gap-2">
            <div className="flex gap-4 p-2">
              {/* LEFT → FROM */}
              <Calendar
                mode="single"
                selected={date?.from}
                onSelect={(selected) => {
                  if (!selected) return;

                  const newFrom = selected;
                  let newTo = date?.to;

                  if (newTo && newFrom > newTo) {
                    newTo = undefined;
                  }

                  setDate({ from: newFrom, to: newTo });

                  if (newFrom && newTo) {
                    applyDates(newFrom, newTo);
                  }
                }}
                month={fromMonth}
                onMonthChange={setFromMonth}
                fromDate={threeYearsAgo}
                toDate={today}
                fromYear={threeYearsAgo.getFullYear()}
                toYear={today.getFullYear()}
                disabled={[{ before: threeYearsAgo }, { after: today }]}
                captionLayout="dropdown"
              />

              {/* RIGHT → TO */}
              <Calendar
                mode="single"
                selected={date?.to}
                onSelect={(selected) => {
                  if (!selected || !date?.from) return;

                  const newFrom = date.from;
                  const newTo = selected;

                  if (newTo < newFrom) return;

                  if (!isValidRange(newFrom, newTo)) {
                    toast.error("Minimum range is 1 month");
                    return;
                  }

                  setDate({ from: newFrom, to: newTo });
                  applyDates(newFrom, newTo);
                }}
                month={toMonth}
                onMonthChange={setToMonth}
                fromDate={threeYearsAgo}
                toDate={today}
                fromYear={threeYearsAgo.getFullYear()}
                toYear={today.getFullYear()}
                disabled={[
                  { before: threeYearsAgo },
                  { after: today },
                  ...(date?.from ? [{ before: date.from }] : []),
                ]}
                captionLayout="dropdown"
              />
            </div>

            <div className="flex flex-wrap gap-2 border-t py-4 px-6">
              {[
                { label: "3 Years", months: 36 },
                { label: "2 Years", months: 24 },
                { label: "1 Year", months: 12 },
                { label: "9 Months", months: 9 },
                { label: "6 Months", months: 6 },
                { label: "3 Months", months: 3 },
              ].map((preset) => (
                <Button
                  key={preset.label}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    const to = today;
                    const from = subMonths(to, preset.months);

                    const boundedFrom =
                      from < threeYearsAgo ? threeYearsAgo : from;

                    setDate({ from: boundedFrom, to });

                    if (!isValidRange(boundedFrom, to)) {
                      toast.error("Date range must be at least 1 month");
                      return;
                    }

                    applyDates(boundedFrom, to);
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </Card>
        </PopoverContent>
      </Popover>
    </div>
  );
}
