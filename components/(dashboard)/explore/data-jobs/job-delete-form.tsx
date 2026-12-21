import { useCallback } from "react";

import { removeJob } from "@/lib/actions/job";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import { Job } from "@/lib/types/jobs";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type JobDeleteFormProps = {
  job: Job;
  onSuccess?: () => void;
};

export function JobDeleteForm({ job, onSuccess }: JobDeleteFormProps) {
  const deleteJobAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      removeJob(prevState, formData, job.id),
    [job],
  );
  const [formState, formAction, isPending] = useFormAction(deleteJobAction, {
    onSuccess,
    successMessage: "Data job deleted",
  });

  return (
    <form action={formAction} className="space-y-4">
      <Label>{job.type}</Label>
      <p className="text-sm text-gray-600">
        Deleting this job may impact visibility on past data updates, and may
        cause issues with debugging in the future.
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
