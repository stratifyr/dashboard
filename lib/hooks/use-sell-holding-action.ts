import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {sellPortfolioSecurity} from "@/lib/actions/portfolio-security";
import {FormState} from "@/lib/types/form-state";
import {PortfolioSecurity} from "@/lib/types/portfolio-security";

export function useSellPortfolioSecurityAction(portfolio: Portfolio, portfolioSecurity: PortfolioSecurity) {
  return useCallback((prevState: FormState, formData: FormData) =>
      sellPortfolioSecurity(
        prevState,
        formData,
        portfolio,
        portfolioSecurity),
    [portfolio, portfolioSecurity]
  );
}