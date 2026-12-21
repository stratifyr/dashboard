import { useCallback } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { updateMarketHoliday } from "@/lib/actions/market-holiday";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import {
  MarketHoliday,
  MarketHolidayUpdateSchema,
} from "@/lib/types/market-holidays";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

type MarketHolidayEditFormProps = {
  holiday: MarketHoliday;
  onSuccess?: () => void;
};

export function MarketHolidayEditForm({
  holiday,
  onSuccess,
}: MarketHolidayEditFormProps) {
  const schema = MarketHolidayUpdateSchema;
  const updateMarketHolidayAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      updateMarketHoliday(prevState, formData, holiday.id),
    [holiday.id],
  );
  const [formState, formAction, isPending] = useFormAction(
    updateMarketHolidayAction,
    {
      onSuccess,
      successMessage: "Holiday updated",
    },
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      description: holiday.description,
    },
    mode: "onChange",
  });


  return (
    <Form {...form}>
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Republic Day" {...field} />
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
            Save
          </Button>
        </div>
      </form>
    </Form>
  );
}
