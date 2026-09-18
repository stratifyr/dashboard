import { useActionState, useCallback, useEffect } from "react";
import { CircleCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { FormState } from "@/lib/types/form-state";
import { removeUniverseSecurity } from "@/lib/actions/universe-security";

type HoldingsDeleteFormProps = {
  portfolio: Portfolio;
  security: PortfolioHolding;
  onSuccess?: () => void;
};

export function HoldingsDeleteForm({
  portfolio,
  security,
  onSuccess,
}: HoldingsDeleteFormProps) {
  const deleteHoldingAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      removeUniverseSecurity(prevState, formData, security.universeSecurityId),
    [security],
  );
  const [formState, formAction, isPending] = useActionState(
    deleteHoldingAction,
    undefined,
  );

  useEffect(() => {
    if (formState?.success) {
      setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
  }, [formState, onSuccess]);

  return (
    <form action={formAction} className="space-y-4">
      <SecurityBlock
        noOfHoldings={portfolio.strategy?.noOfHoldings}
        universeSize={portfolio.universe.size}
        zRank={security.zRank}
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.previousClose)}
        qty={security.quantity}
        averagePrice={Number(security.averagePrice)}
      />
      <p className="text-sm text-gray-600">
        Your portfolio is structured to maintain{" "}
        {portfolio.strategy?.noOfHoldings} holdings. Deleting this holding may
        impact the alignment with your investment strategy.
      </p>

      {formState?.message && (
        <p className="text-sm text-red-500">{formState.message}</p>
      )}

      <div className="flex flex-row gap-2 items-center">
        <Button
          disabled={isPending || formState?.success}
          type="submit"
          variant="destructive"
        >
          Delete
        </Button>
        {formState?.success && (
          <CircleCheck size={20} className="text-profit" />
        )}
      </div>
    </form>
  );
}
