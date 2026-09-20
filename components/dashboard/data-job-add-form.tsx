import { useActionState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";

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

  const toastShownRef = useRef(false);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      toast.success("Data job created");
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

      <div className="flex flex-row gap-2 items-center">
        <Button disabled={isPending || formState?.success} type="submit">
          Confirm
        </Button>
      </div>
    </form>
  );
}
