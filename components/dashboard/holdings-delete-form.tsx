import { useActionState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { FormState } from "@/lib/types/form-state";
import { removeHolding } from "@/lib/actions/universe-security";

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
      removeHolding(prevState, formData, security.universeSecurityId),
    [security],
  );
  const [formState, formAction, isPending] = useActionState(
    deleteHoldingAction,
    undefined,
  );

  const toastShownRef = useRef(false);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      toast.success("Holding deleted");
      setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
  }, [formState, onSuccess]);

  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);
    }
  }, [formState]);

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
