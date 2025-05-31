import {useActionState, useEffect} from "react";
import {CircleCheck, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import * as React from "react";
import {Portfolio} from "@/lib/types/portfolio";
import {useDeletePortfolioAction} from "@/lib/hooks/use-delete-portfolio-action";
import {PortfolioSecurity} from "@/lib/types/portfolio-security";
import {useDeleteHoldingAction} from "@/lib/hooks/use-delete-holding-action";
import {SecurityBlock} from "@/components/dashboard/security-block";

type DeleteHoldingFormProps = {
  portfolio: Portfolio
  security: PortfolioSecurity
  onSuccess?: () => void
}

export function DeleteHoldingForm({ portfolio, security, onSuccess }: DeleteHoldingFormProps) {
  const deleteHoldingAction = useDeleteHoldingAction(portfolio, security)
  const [formState, formAction, isPending] = useActionState(deleteHoldingAction, undefined);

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
        Your portfolio is structured to maintain {portfolio.noOfHoldings} holdings. Deleting this holding may impact the alignment with your investment strategy.
      </p>

      {formState?.message && (
        <p className="text-sm text-red-500">{formState.message}</p>
      )}

      <div className="flex flex-row gap-2 items-center">
        <Button disabled={isPending || formState?.success} type="submit" variant="destructive">
          Delete
        </Button>
        {formState?.success && <CircleCheck size={20} className="text-green-600" />}
      </div>
    </form>
  );
}