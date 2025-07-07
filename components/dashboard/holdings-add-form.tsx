import { useActionState, useCallback, useEffect } from "react";
import { CircleCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { createPortfolioSecurity } from "@/lib/actions/portfolio-security";
import { Portfolio } from "@/lib/types/portfolio";
import { UniverseSecurity } from "@/lib/types/portfolio-universe";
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
      createPortfolioSecurity(
        prevState,
        formData,
        portfolio.id,
        security.securityId,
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
        portfolio={portfolio}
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
          <CircleCheck size={20} className="text-green-600" />
        )}
      </div>
    </form>
  );
}
