"use client";

import { useEffect, useState } from "react";
import { subMonths, subYears } from "date-fns";
import { type DateRange } from "react-day-picker";
import { parseYYYYMMDD } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Card } from "@/components/ui/card";
import { DateRangeDisplay } from "@/components/ui/date-range";

type DatePickerWithRangeProps = {
  startDate: string;
  endDate: string;
};

export function DatePickerWithRange({
  startDate,
  endDate,
}: DatePickerWithRangeProps) {
  const start = parseYYYYMMDD(startDate);
  const end = parseYYYYMMDD(endDate);
  const [fromMonth, setFromMonth] = useState(start);
  const [toMonth, setToMonth] = useState(end);
  const [date, setDate] = useState<DateRange | undefined>({
    from: start,
    to: end,
  });

  useEffect(() => {
    if (date?.from) setFromMonth(date.from);
    if (date?.to) setToMonth(date.to);
  }, [date]);

  return (
    <Field className="w-60">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            id="date-picker-range"
            className="justify-start px-2.5 font-normal"
          >
            <DateRangeDisplay startDate={startDate} endDate={endDate} />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" side="left" align="start">
          <Card className="w-full p-0 md-0 border-0 shadow-none gap-2">
            <div className="flex gap-4 p-2">
              <div>
                <Calendar
                  mode="range"
                  selected={date}
                  onSelect={setDate}
                  month={fromMonth}
                  onMonthChange={setFromMonth}
                  fromDate={start}
                  toDate={end}
                  disabled={[{ before: start }, { after: end }]}
                />
              </div>

              <div>
                <Calendar
                  mode="range"
                  selected={date}
                  onSelect={setDate}
                  month={toMonth}
                  onMonthChange={setToMonth}
                  fromDate={start}
                  toDate={end}
                  disabled={[{ before: start }, { after: end }]}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t py-4 px-6">
              {[
                { label: "1 Year", getFrom: () => subYears(end, 1) },
                { label: "6 Months", getFrom: () => subMonths(end, 6) },
                { label: "3 Months", getFrom: () => subMonths(end, 3) },
              ].map((preset) => (
                <Button
                  key={preset.label}
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    const from = preset.getFrom();
                    const boundedFrom = from < start ? start : from;

                    setDate({ from: boundedFrom, to: end });
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </Card>
        </PopoverContent>
      </Popover>
    </Field>
  );
}
