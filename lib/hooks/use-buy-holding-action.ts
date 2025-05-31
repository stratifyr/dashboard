import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {buyPortfolioSecurity} from "@/lib/actions/portfolio-security";
import {FormState} from "@/lib/types/form-state";
import {PortfolioSecurity} from "@/lib/types/portfolio-security";

export function useBuyPortfolioSecurityAction(portfolio: Portfolio, portfolioSecurity: PortfolioSecurity) {
  return useCallback((prevState: FormState, formData: FormData) =>
      buyPortfolioSecurity(
        prevState,
        formData,
        portfolio,
        portfolioSecurity),
    [portfolio, portfolioSecurity]
  );
}