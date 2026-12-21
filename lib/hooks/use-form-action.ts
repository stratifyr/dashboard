"use client";

import { useActionState } from "react";

import type { ExternalToast } from "sonner";

import { useOnError } from "@/lib/hooks/use-on-error";
import { useOnSuccess } from "@/lib/hooks/use-on-success";
import type { FormState } from "@/lib/types/form-state";

export type FormAction = (
  prevState: FormState,
  formData: FormData,
) => Promise<FormState>;

type UseFormActionOptions = {
  onSuccess?: (formState: FormState) => void;
  successMessage?: string;
  toastOptions?: ExternalToast;
  /** Set to false when the form renders errors inline instead of a toast. */
  showErrorToast?: boolean;
};

export function useFormAction(
  action: FormAction,
  {
    onSuccess,
    successMessage,
    toastOptions,
    showErrorToast = true,
  }: UseFormActionOptions = {},
) {
  const [formState, formAction, isPending] = useActionState(action, undefined);

  useOnSuccess(
    formState,
    () => onSuccess?.(formState),
    successMessage,
    toastOptions,
  );
  useOnError(formState, undefined, showErrorToast);

  return [formState, formAction, isPending] as const;
}
