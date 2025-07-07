import { useActionState, useCallback, useEffect } from "react";
import { CircleCheck } from "lucide-react";

import { removeUniverseSecurity } from "@/lib/actions/universe-security";
import { Button } from "@/components/ui/button";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { Portfolio } from "@/lib/types/portfolio";
import { UniverseSecurity } from "@/lib/types/portfolio-universe";
import { FormState } from "@/lib/types/form-state";

type UniverseSecurityDeleteFormProps = {
  portfolio: Portfolio;
  security: UniverseSecurity;
  onSuccess?: () => void;
};

export function UniverseSecurityDeleteForm({
  portfolio,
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
        This action will remove the stock from your universe and exclude it from
        portfolio rebalancing. Please review and confirm carefully.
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
          Yes, Delete
        </Button>
        {formState?.success && (
          <CircleCheck size={20} className="text-green-600" />
        )}
      </div>
    </form>
  );
}
