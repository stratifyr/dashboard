import { useEffect } from "react";

import { toast } from "sonner";

import { FormState } from "@/lib/types/form-state";

export function useOnError(
  formState: FormState,
  onError?: () => void,
  enabled = true,
) {
  useEffect(() => {
    if (enabled && formState?.message && !formState?.success) {
      toast.error(formState.message);
      onError?.();
    }
  }, [enabled, formState, onError]);
}
