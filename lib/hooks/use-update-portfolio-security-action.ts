import {Portfolio, PortfolioSecurity, UniverseSecurity} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {updatePortfolio, updatePortfolioSecurity} from "@/lib/actions/portfolio";
import {FormState} from "@/lib/types/form-state";
import {patchPortfolioSecurity} from "@/lib/api/portfolio";

export function useUpdatePortfolioSecurityAction(
  action: "BUY" | "SELL" | "REPLACE",
  portfolio: Portfolio,
  portfolioSecurity: PortfolioSecurity,
  replacementSecurity?: UniverseSecurity,
  buyPrice?: number,
  sellPrice?: number,
  ) {
  return useCallback((prevState: FormState, formData: FormData) =>
      updatePortfolioSecurity(
        prevState,
        formData,
        portfolio.id,
        portfolioSecurity,
        Number(portfolio.cashBalance),
        action,
        replacementSecurity,
        buyPrice,
        sellPrice),
    [portfolio, portfolioSecurity, action, replacementSecurity, buyPrice, sellPrice]
  );
}