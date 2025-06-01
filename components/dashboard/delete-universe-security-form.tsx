import {useActionState, useEffect} from "react";
import {CircleCheck, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import * as React from "react";
import {Portfolio} from "@/lib/types/portfolio";
import {useDeletePortfolioAction} from "@/lib/hooks/use-delete-portfolio-action";
import {PortfolioSecurity} from "@/lib/types/portfolio-security";
import {useDeleteHoldingAction} from "@/lib/hooks/use-delete-holding-action";
import {SecurityBlock} from "@/components/dashboard/security-block";
import {UniverseSecurity} from "@/lib/types/portfolio-universe";
import {useDeleteUniverseSecurityAction} from "@/lib/hooks/use-delete-universe-security-action";

type DeleteUniverseSecurityFormProps = {
  portfolio: Portfolio
  security: UniverseSecurity
  onSuccess?: () => void
}

export function DeleteUniverseSecurityForm({ portfolio, security, onSuccess }: DeleteUniverseSecurityFormProps) {
  const deleteUniverseSecurityAction = useDeleteUniverseSecurityAction(portfolio, security)
  const [formState, formAction, isPending] = useActionState(deleteUniverseSecurityAction, undefined);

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
      />
      <p className="text-sm text-gray-600">
        This action will remove the stock from your universe and exclude it from portfolio rebalancing. Please review and confirm carefully.
      </p>

      {formState?.message && (
        <p className="text-sm text-red-500">{formState.message}</p>
      )}

      <div className="flex flex-row gap-2 items-center">
        <Button disabled={isPending || formState?.success} type="submit" variant="destructive">
          Yes, Delete
        </Button>
        {formState?.success && <CircleCheck size={20} className="text-green-600" />}
      </div>
    </form>
  );
}