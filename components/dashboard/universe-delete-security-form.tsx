import { useActionState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

import { removeUniverseSecurity } from "@/lib/actions/universe-security";
import { Button } from "@/components/ui/button";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { UniverseSecurity } from "@/lib/types/universe-security";
import { FormState } from "@/lib/types/form-state";
import { Strategy } from "@/lib/types/strategy";
import { Universe } from "@/lib/types/universe";

type UniverseSecurityDeleteFormProps = {
  universe: Universe;
  strategy: Strategy;
  security: UniverseSecurity;
  onSuccess?: () => void;
};

export function UniverseSecurityDeleteForm({
  universe,
  strategy,
  security,
  onSuccess,
}: UniverseSecurityDeleteFormProps) {
  const deleteUniverseSecurityAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      removeUniverseSecurity(prevState, formData, security.id),
    [security],
  );
  const [formState, formAction, isPending] = useActionState(
    deleteUniverseSecurityAction,
    undefined,
  );

  const toastShownRef = useRef(false);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      toast.success("Security removed from universe");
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
        noOfHoldings={strategy.noOfHoldings}
        universeSize={universe.universeSecurities.length}
        zRank={security.zRank}
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.previousClose)}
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
