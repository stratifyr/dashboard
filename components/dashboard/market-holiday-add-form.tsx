"use client";

import { useActionState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { createMarketHoliday } from "@/lib/actions/market-holiday";
import { useOnSuccess } from "@/lib/hooks/use-on-success";
import { useOnError } from "@/lib/hooks/use-on-error";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MarketHolidayCreateSchema } from "@/lib/types/market-holidays";
import { FormState } from "@/lib/types/form-state";

type MarketHolidayAddFormProps = {
  exchange: "NSE" | "NASDAQ";
  onSuccess?: () => void;
};

export function MarketHolidayAddForm({
  exchange,
  onSuccess,
}: MarketHolidayAddFormProps) {
  const schema = MarketHolidayCreateSchema;
  const createMarketHolidayAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      createMarketHoliday(prevState, formData),
    [],
  );
  const [formState, formAction, isPending] = useActionState(
    createMarketHolidayAction,
    undefined,
  );

  const today = new Date();
  const endOfYear = new Date(today.getFullYear(), 11, 31);
  const fiveYearsAgo = new Date();
  fiveYearsAgo.setFullYear(today.getFullYear() - 5);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      exchange,
      date: "",
      description: "",
    },
    mode: "onChange",
  });

  useOnSuccess(formState, onSuccess, "Holiday created");
  useOnError(formState);

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="exchange" value={exchange} />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value
                        ? format(new Date(field.value), "dd-MM-yyyy")
                        : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value ? new Date(field.value) : undefined}
                      onSelect={(date) => {
                        field.onChange(date ? format(date, "yyyy-MM-dd") : "");
                      }}
                      initialFocus
                      captionLayout="dropdown"
                      startMonth={fiveYearsAgo}
                      endMonth={endOfYear}
                      disabled={[
                        { before: fiveYearsAgo },
                        { after: endOfYear },
                      ]}
                    />
                  </PopoverContent>
                </Popover>
              </FormControl>
              <Input
                type="hidden"
                name="date"
                value={field.value ?? ""}
                readOnly
              />
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Christmas" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-row gap-2 items-center">
          <Button
            disabled={
              !form.formState.isValid || isPending || formState?.success
            }
            type="submit"
          >
            Create
          </Button>
        </div>
      </form>
    </Form>
  );
}
