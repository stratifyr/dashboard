import { useCallback } from "react";

import { createJob } from "@/lib/actions/job";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type JobAddFormProps = {
  job: string;
  onSuccess?: () => void;
};

export function JobAddForm({ job, onSuccess }: JobAddFormProps) {
  const createJobAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      createJob(prevState, formData, job),
    [job],
  );
  const [formState, formAction, isPending] = useFormAction(createJobAction, {
    onSuccess,
    successMessage: "Data job created",
  });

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
