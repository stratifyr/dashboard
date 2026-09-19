import { useActionState, useCallback, useEffect } from "react";
import { CircleCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { Security } from "@/lib/types/security";
import { FormState } from "@/lib/types/form-state";
import { createUniverseSecurity } from "@/lib/actions/universe-security";
import { Universe } from "@/lib/types/universe";

type UniverseAddSecurityFormProps = {
  universe: Universe;
  security: Security;
  onSuccess?: () => void;
};

export function UniverseAddSecurityForm({
  universe,
  security,
  onSuccess,
}: UniverseAddSecurityFormProps) {
  const createUniverseSecurityAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      createUniverseSecurity(
        prevState,
        formData,
        universe.id,
        security.id,
        null,
        null,
      ),
    [universe, security],
  );
  const [formState, formAction, isPending] = useActionState(
    createUniverseSecurityAction,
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
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.previousClose)}
      />
      <p className="text-sm text-gray-600">
        Please confirm to add this stock to your universe.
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
