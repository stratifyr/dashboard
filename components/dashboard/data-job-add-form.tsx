import { useActionState, useCallback, useEffect } from "react";
import { CircleCheck } from "lucide-react";

import { createMarketDataJob } from "@/lib/actions/market-data-job";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormState } from "@/lib/types/form-state";

type DataJobAddFormProps = {
  job: string;
  onSuccess?: () => void;
};

export function DataJobAddForm({ job, onSuccess }: DataJobAddFormProps) {
  const createMarketDataJobAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      createMarketDataJob(prevState, formData, job),
    [job],
  );
  const [formState, formAction, isPending] = useActionState(
    createMarketDataJobAction,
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
      <Label>
        {job
          .toLowerCase()
          .replace(/_/g, " ")
          .replace(/\b\w/g, (char) => char.toUpperCase())}
      </Label>
      <p className="text-sm text-gray-600">
        You are manually adding a data job. The job will be queued, and the
        system will start the execution during the next run.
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
