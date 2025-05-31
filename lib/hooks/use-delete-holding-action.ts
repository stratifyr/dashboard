import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {FormState} from "@/lib/types/form-state";
import {removePortfolioSecurity} from "@/lib/actions/portfolio-security";
import {PortfolioSecurity} from "@/lib/types/portfolio-security";

export function useDeleteHoldingAction(portfolio: Portfolio, security: PortfolioSecurity) {
  return useCallback((prevState: FormState, formData: FormData) =>
      removePortfolioSecurity(prevState, formData, portfolio, security),
    [portfolio, security]
  );
}