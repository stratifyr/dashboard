"use client";

import { useActionState, useCallback } from "react";
import { format } from "date-fns";

import { removeMarketHoliday } from "@/lib/actions/market-holiday";
import { useOnSuccess } from "@/lib/hooks/use-on-success";
import { useOnError } from "@/lib/hooks/use-on-error";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormState } from "@/lib/types/form-state";
import { MarketHoliday } from "@/lib/types/market-holidays";

type MarketHolidayDeleteFormProps = {
  holiday: MarketHoliday;
  onSuccess?: () => void;
};

export function MarketHolidayDeleteForm({
  holiday,
  onSuccess,
}: MarketHolidayDeleteFormProps) {
  const deleteHolidayAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      removeMarketHoliday(prevState, formData, holiday.id),
    [holiday],
  );
  const [formState, formAction, isPending] = useActionState(
    deleteHolidayAction,
    undefined,
  );

  useOnSuccess(formState, onSuccess, "Holiday deleted");
  useOnError(formState);

  return (
    <form action={formAction} className="space-y-4">
      <Label>
        {holiday.description} ({format(new Date(holiday.date), "dd-MM-yyyy")})
      </Label>
      <p className="text-sm text-gray-600">
        Deleting this holiday may impact market data accuracy for this date.
      </p>

      <div className="flex flex-row gap-2 items-center">
        <Button
          disabled={isPending || formState?.success}
          type="submit"
          variant="destructive"
        >
          Delete
        </Button>
      </div>
    </form>
  );
}
