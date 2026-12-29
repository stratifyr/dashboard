"use client";

import { useEffect, useMemo, useState } from "react";

import { subMonths } from "date-fns";
import { type DateRange } from "react-day-picker";
import { toast } from "sonner";

import { formatDate, parseYYYYMMDD } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { DateRangeDisplay } from "@/components/ui/date-range";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const MIN_RANGE_DAYS = 30;

const RANGE_PRESETS = [
  { label: "3Y", months: 36 },
  { label: "2Y", months: 24 },
  { label: "1Y", months: 12 },
  { label: "9M", months: 9 },
  { label: "6M", months: 6 },
  { label: "3M", months: 3 },
];

type DatePickerWithRangeProps = {
  startDate: string;
  endDate: string;
  onDateChange: (startDate: string, endDate: string) => void;
};

export function DatePickerWithRange({
  startDate,
  endDate,
  onDateChange,
}: DatePickerWithRangeProps) {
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

    onDateChange(formatDate(from), formatDate(to));
  };

  const applyPreset = (months: number) => {
    const to = today;
    const from = subMonths(to, months);

    const boundedFrom = from < threeYearsAgo ? threeYearsAgo : from;

    setDate({ from: boundedFrom, to });

    if (!isValidRange(boundedFrom, to)) {
      toast.error("Date range must be at least 1 month");
      return;
    }

    applyDates(boundedFrom, to);
  };

  return (
    <div className="flex w-full max-w-[280px] flex-col items-stretch gap-1.5 lg:w-auto lg:max-w-none lg:items-start">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            className="h-auto w-full justify-center px-2.5 py-1.5 font-normal lg:w-auto lg:justify-start"
          >
            <DateRangeDisplay startDate={startDate} endDate={endDate} />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="max-h-[calc(100dvh-2rem)] w-auto max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain p-0"
          side="bottom"
          align="center"
          sideOffset={6}
          collisionPadding={8}
        >
          <Card className="w-full gap-2 border-0 p-0 py-0 shadow-none">
            <div className="flex flex-col gap-2 p-2 sm:flex-row sm:gap-4">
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
          </Card>
        </PopoverContent>
      </Popover>
      <div className="flex w-full flex-row gap-1">
        {RANGE_PRESETS.map((preset) => (
          <Button
            key={preset.label}
            variant="outline"
            size="xs"
            className="h-7 min-w-0 flex-1 px-0 sm:h-6"
            onClick={() => applyPreset(preset.months)}
          >
            {preset.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
