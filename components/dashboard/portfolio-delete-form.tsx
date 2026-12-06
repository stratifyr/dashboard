import { useActionState, useCallback } from "react";

import { Button } from "@/components/ui/button";
import { useOnSuccess } from "@/lib/hooks/use-on-success";
import { useOnError } from "@/lib/hooks/use-on-error";
import { clearPortfolioGuide } from "@/components/dashboard/portfolio-guide";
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

  useOnSuccess(
    formState,
    () => {
      clearPortfolioGuide(portfolio.id);
      onSuccess?.();
    },
    "Portfolio deleted",
  );
  useOnError(formState);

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
