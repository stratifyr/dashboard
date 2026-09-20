import { useActionState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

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

  const toastShownRef = useRef(false);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      toast.success("Security added to universe");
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
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.previousClose)}
      />
      <p className="text-sm text-gray-600">
        Please confirm to add this stock to your universe.
      </p>

      <div className="flex flex-row gap-2 items-center">
        <Button disabled={isPending || formState?.success} type="submit">
          Confirm
        </Button>
      </div>
    </form>
  );
}
