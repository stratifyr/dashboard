import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {replacePortfolioSecurity} from "@/lib/actions/portfolio-security";
import {FormState} from "@/lib/types/form-state";
import {PortfolioSecurity} from "@/lib/types/portfolio-security";
import {UniverseSecurity} from "@/lib/types/portfolio-universe";

export function useReplacePortfolioSecurityAction(portfolio: Portfolio, security: PortfolioSecurity, replacement: UniverseSecurity) {
  return useCallback((prevState: FormState, formData: FormData) =>
      replacePortfolioSecurity(
        prevState,
        formData,
        portfolio,
        security,
        replacement,
      ),
    [portfolio, security, replacement]
  );
}