import {useActionState, useEffect} from "react";
import {CircleCheck, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import * as React from "react";
import {Portfolio} from "@/lib/types/portfolio";
import {SecurityBlock} from "@/components/dashboard/security-block";
import {UniverseSecurity} from "@/lib/types/portfolio-universe";
import {useAddHoldingAction} from "@/lib/hooks/use-add-holding-action";

type AddHoldingFormProps = {
  portfolio: Portfolio
  security: UniverseSecurity
  onSuccess?: () => void
}

export function AddHoldingForm({ portfolio, security, onSuccess }: AddHoldingFormProps) {
  const createHoldingAction = useAddHoldingAction(portfolio, security)
  const [formState, formAction, isPending] = useActionState(createHoldingAction, undefined);

  useEffect(() => {
    if (formState?.success) {
      setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
  }, [formState]);

  return (
    <form action={formAction} className="space-y-4">
      <SecurityBlock
        portfolio={portfolio}
        zRank={security.zRank}
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.marketData.close)}
        qty={security.quantity}
        averagePrice={Number(security.averagePrice)}
      />
      <p className="text-sm text-gray-600">
        Please confirm to add this stock to your portfolio. You can specify the desired units later.
      </p>

      {formState?.message && (
        <p className="text-sm text-red-500">{formState.message}</p>
      )}

      <div className="flex flex-row gap-2 items-center">
        <Button disabled={isPending || formState?.success} type="submit">
          Confirm
        </Button>
        {formState?.success && <CircleCheck size={20} className="text-green-600" />}
      </div>
    </form>
  );
}