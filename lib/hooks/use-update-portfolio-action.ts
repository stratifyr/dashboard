import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {updatePortfolio} from "@/lib/actions/portfolio";
import {FormState} from "@/lib/types/form-state";

export function useUpdatePortfolioAction(portfolio: Portfolio) {
  return useCallback((prevState: FormState, formData: FormData) =>
      updatePortfolio(prevState, formData, portfolio.id, Number(portfolio.cashBalance)),
    [portfolio.id, portfolio.cashBalance]
  );
}