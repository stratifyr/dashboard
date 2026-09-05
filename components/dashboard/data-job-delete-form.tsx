import { useActionState, useCallback, useEffect } from "react";
import { CircleCheck } from "lucide-react";

import { removeMarketDataJob } from "@/lib/actions/market-data-job";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormState } from "@/lib/types/form-state";
import { MarketDataJob } from "@/lib/types/market-data-jobs";

type DataJobDeleteFormProps = {
  job: MarketDataJob;
  onSuccess?: () => void;
};

export function DataJobDeleteForm({ job, onSuccess }: DataJobDeleteFormProps) {
  const deleteJobAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      removeMarketDataJob(prevState, formData, job.id),
    [job],
  );
  const [formState, formAction, isPending] = useActionState(
    deleteJobAction,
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
      <Label>{job.type}</Label>
      <p className="text-sm text-gray-600">
        Deleting this job may impact visibility on past data updates, and may
        cause issues with debugging in the future.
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
          Delete
        </Button>
        {formState?.success && (
          <CircleCheck size={20} className="text-profit" />
        )}
      </div>
    </form>
  );
}
