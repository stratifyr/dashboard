import { useCallback } from "react";

import { removePortfolio } from "@/lib/actions/portfolio";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import { Portfolio } from "@/lib/types/portfolio";

import { clearPortfolioGuide } from "@/components/(dashboard)/portfolios/portfolio-guide";
import { Button } from "@/components/ui/button";

type PortfolioDeleteFormProps = {
  portfolio: Portfolio;
  onSuccess?: () => void;
};

export function PortfolioDeleteForm({
  portfolio,
  onSuccess,
}: PortfolioDeleteFormProps) {
  const deletePortfolioAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      removePortfolio(prevState, formData, portfolio.id),
    [portfolio],
  );
  const [formState, formAction, isPending] = useFormAction(
    deletePortfolioAction,
    {
      onSuccess: () => {
        clearPortfolioGuide(portfolio.id);
        onSuccess?.();
      },
      successMessage: "Portfolio deleted",
    },
  );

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
