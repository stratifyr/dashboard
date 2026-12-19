import { useActionState, useCallback } from "react";

import { createJob } from "@/lib/actions/job";
import { useOnSuccess } from "@/lib/hooks/use-on-success";
import { useOnError } from "@/lib/hooks/use-on-error";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FormState } from "@/lib/types/form-state";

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
  const [formState, formAction, isPending] = useActionState(
    createJobAction,
    undefined,
  );

  useOnSuccess(formState, onSuccess, "Data job created");
  useOnError(formState);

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
