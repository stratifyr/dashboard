import { useActionState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Portfolio } from "@/lib/types/portfolio";
import { FormState } from "@/lib/types/form-state";
import { removePortfolio } from "@/lib/actions/portfolio";

type DeletePortfolioFormProps = {
  portfolio: Portfolio;
  onSuccess?: () => void;
};

export function DeletePortfolioForm({
  portfolio,
  onSuccess,
}: DeletePortfolioFormProps) {
  const deletePortfolioAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      removePortfolio(prevState, formData, portfolio.id),
    [portfolio],
  );
  const [formState, formAction, isPending] = useActionState(
    deletePortfolioAction,
    undefined,
  );

  const toastShownRef = useRef(false);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      toast.success("Portfolio deleted");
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
      <p className="text-sm text-gray-600">
        This action cannot be undone. Deleting will permanently remove the
        portfolio and the associate data.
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
