import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {FormState} from "@/lib/types/form-state";
import {createPortfolioSecurity} from "@/lib/actions/portfolio-security";
import {UniverseSecurity} from "@/lib/types/portfolio-universe";

export function useAddHoldingAction(portfolio: Portfolio, security: UniverseSecurity) {
  return useCallback((prevState: FormState, formData: FormData) =>
      createPortfolioSecurity(prevState, formData, portfolio, security),
    [portfolio, security]
  );
}