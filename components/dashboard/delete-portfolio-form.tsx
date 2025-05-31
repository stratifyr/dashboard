import {useActionState, useEffect} from "react";
import {CircleCheck, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import * as React from "react";
import {Portfolio} from "@/lib/types/portfolio";
import {useDeletePortfolioAction} from "@/lib/hooks/use-delete-portfolio-action";

type DeletePortfolioFormProps = {
  portfolio: Portfolio
  onSuccess?: () => void
}

export function DeletePortfolioForm({ portfolio, onSuccess }: DeletePortfolioFormProps) {
  const deletePortfolioAction = useDeletePortfolioAction(portfolio)
  const [formState, formAction, isPending] = useActionState(deletePortfolioAction, undefined);

  useEffect(() => {
    if (formState?.success) {
      setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
  }, [formState]);

  return (
    <form action={formAction} className="space-y-4">
      <p className="text-sm text-gray-600">
        This action cannot be undone. Deleting will permanently remove the portfolio and the associate data.
      </p>

      {formState?.message && (
        <p className="text-sm text-red-500">{formState.message}</p>
      )}

      <div className="flex flex-row gap-2 items-center">
        <Button disabled={isPending || formState?.success} type="submit" variant="destructive">
          Delete
        </Button>
        {formState?.success && <CircleCheck size={20} className="text-green-600" />}
      </div>
    </form>
  );
}