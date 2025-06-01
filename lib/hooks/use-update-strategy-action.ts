import {useCallback} from "react";
import {FormState} from "@/lib/types/form-state";
import {updateStrategy} from "@/lib/actions/strategy";

export function useUpdateStrategyAction(id: number, portfolioId?: number) {
  return useCallback((prevState: FormState, formData: FormData) =>
      updateStrategy(prevState, formData, id, portfolioId),
    [id]
  );
}