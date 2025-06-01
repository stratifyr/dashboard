import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {updatePortfolio} from "@/lib/actions/portfolio";
import {FormState} from "@/lib/types/form-state";
import {editUniverse} from "@/lib/actions/universe";

export function useUpdateUniverseAction(id: number, portfolioId?: number) {
  return useCallback((prevState: FormState, formData: FormData) =>
      editUniverse(prevState, formData, id, portfolioId),
    [id]
  );
}