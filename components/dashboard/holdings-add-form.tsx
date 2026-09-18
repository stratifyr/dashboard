import { useActionState, useCallback, useEffect } from "react";
import { CircleCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { createUniverseSecurity } from "@/lib/actions/universe-security";
import { Portfolio } from "@/lib/types/portfolio";
import { UniverseSecurity } from "@/lib/types/universe-security";
import { FormState } from "@/lib/types/form-state";

type HoldingsAddFormProps = {
  portfolio: Portfolio;
  security: UniverseSecurity;
  onSuccess?: () => void;
};

export function HoldingsAddForm({
  portfolio,
  security,
  onSuccess,
}: HoldingsAddFormProps) {
  const createHoldingAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      createUniverseSecurity(
        prevState,
        formData,
        portfolio.id,
        security.securityId,
        0,
        0,
      ),
    [portfolio, security],
  );
  const [formState, formAction, isPending] = useActionState(
    createHoldingAction,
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
      />
      <p className="text-sm text-gray-600">
        Please confirm to add this stock to your portfolio. You can specify the
        desired units later.
      </p>

      {formState?.message && (
        <p className="text-sm text-red-500">{formState.message}</p>
      )}

      <div className="flex flex-row gap-2 items-center">
        <Button disabled={isPending || formState?.success} type="submit">
          Confirm
        </Button>
        {formState?.success && (
          <CircleCheck size={20} className="text-profit" />
        )}
      </div>
    </form>
  );
}
