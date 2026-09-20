import { useEffect } from "react";
import { toast } from "sonner";

import { FormState } from "@/lib/types/form-state";

export function useOnError(formState: FormState, onError?: () => void) {
  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);
      onError?.();
    }
  }, [formState, onError]);
}
