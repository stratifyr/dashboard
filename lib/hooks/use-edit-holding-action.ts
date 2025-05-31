import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {FormState} from "@/lib/types/form-state";
import {createPortfolioSecurity, editPortfolioSecurity} from "@/lib/actions/portfolio-security";
import {PortfolioSecurity} from "@/lib/types/portfolio-security";

export function useEditHoldingAction(portfolio: Portfolio, security: PortfolioSecurity) {
  return useCallback((prevState: FormState, formData: FormData) =>
      editPortfolioSecurity(prevState, formData, portfolio, security),
    [portfolio, security]
  );
}