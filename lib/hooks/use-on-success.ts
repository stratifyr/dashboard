import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { FormState } from "@/lib/types/form-state";

export function useOnSuccess(
  formState: FormState,
  onSuccess?: () => void,
  toastMessage?: string,
) {
  const toastShownRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      if (toastMessage) {
        toast.success(toastMessage);
      }
      timerRef.current = setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [formState, onSuccess, toastMessage]);
}
