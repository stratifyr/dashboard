import { useActionState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useOnSuccess } from "@/lib/hooks/use-on-success";
import { useOnError } from "@/lib/hooks/use-on-error";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  MarketHoliday,
  MarketHolidayUpdateSchema,
} from "@/lib/types/market-holidays";
import { FormState } from "@/lib/types/form-state";
import { updateMarketHoliday } from "@/lib/actions/market-holiday";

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
  const [formState, formAction, isPending] = useActionState(
    updateMarketHolidayAction,
    undefined,
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      description: holiday.description,
    },
    mode: "onChange",
  });

  useOnSuccess(formState, onSuccess, "Holiday updated");
  useOnError(formState);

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
