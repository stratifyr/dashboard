"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { FormState } from "@/lib/types/form-state";

export function useOnSuccess(
  formState: FormState,
  onSuccess?: () => void,
  toastMessage?: string,
) {
  const router = useRouter();
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const toastShownRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      timerRef.current = setTimeout(() => {
        if (toastMessage) {
          toast.success(toastMessage);
        }
        onSuccessRef.current?.();
        if (formState?.redirect) {
          router.push(formState.redirect);
          router.refresh();
        }
      }, 500);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [formState, router, toastMessage]);
}
