import { useCallback } from "react";

import { createUniverseSecurity } from "@/lib/actions/universe-security";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import { Security } from "@/lib/types/security";
import { Universe } from "@/lib/types/universe";

import { SecurityBlock } from "@/components/(dashboard)/portfolios/security-block";
import { Button } from "@/components/ui/button";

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
  const [formState, formAction, isPending] = useFormAction(
    createUniverseSecurityAction,
    {
      onSuccess,
      successMessage: "Security added to universe",
    },
  );

  return (
    <form action={formAction} className="space-y-4">
      <SecurityBlock
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.previousClose)}
        currency={security.currency}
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
