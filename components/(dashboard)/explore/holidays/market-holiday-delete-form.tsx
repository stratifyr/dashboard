"use client";

import { useCallback } from "react";

import { format } from "date-fns";

import { removeMarketHoliday } from "@/lib/actions/market-holiday";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import { MarketHoliday } from "@/lib/types/market-holidays";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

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
  const [formState, formAction, isPending] = useFormAction(
    deleteHolidayAction,
    {
      onSuccess,
      successMessage: "Holiday deleted",
    },
  );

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
