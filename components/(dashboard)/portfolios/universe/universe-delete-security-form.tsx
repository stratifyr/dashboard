import { useCallback } from "react";

import { removeUniverseSecurity } from "@/lib/actions/universe-security";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import { Strategy } from "@/lib/types/strategy";
import { Universe } from "@/lib/types/universe";
import { UniverseSecurity } from "@/lib/types/universe-security";

import { SecurityBlock } from "@/components/(dashboard)/portfolios/security-block";
import { Button } from "@/components/ui/button";

type UniverseDeleteSecurityFormProps = {
  universe: Universe;
  strategy: Strategy;
  security: UniverseSecurity;
  onSuccess?: () => void;
};

export function UniverseDeleteSecurityForm({
  universe,
  strategy,
  security,
  onSuccess,
}: UniverseDeleteSecurityFormProps) {
  const deleteUniverseSecurityAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      removeUniverseSecurity(prevState, formData, security.id),
    [security],
  );
  const [formState, formAction, isPending] = useFormAction(
    deleteUniverseSecurityAction,
    {
      onSuccess,
      successMessage: "Security removed from universe",
    },
  );

  return (
    <form action={formAction} className="space-y-4">
      <SecurityBlock
        noOfHoldings={strategy.noOfHoldings}
        universeSize={universe.universeSecurities.length}
        zRank={security.zRank}
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.previousClose)}
        currency={security.currency}
      />
      <p className="text-sm text-gray-600">
        This action will remove the stock from your universe and exclude it from
        portfolio rebalancing. Please review and confirm carefully.
      </p>

      <div className="flex flex-row gap-2 items-center">
        <Button
          disabled={isPending || formState?.success}
          type="submit"
          variant="destructive"
        >
          Yes, Delete
        </Button>
      </div>
    </form>
  );
}
