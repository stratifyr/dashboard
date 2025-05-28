import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {removePortfolio, updatePortfolio} from "@/lib/actions/portfolio";
import {FormState} from "@/lib/types/form-state";

export function useDeletePortfolioAction(portfolio: Portfolio) {
  return useCallback((prevState: FormState, formData: FormData) =>
      removePortfolio(prevState, formData, portfolio.id),
    [portfolio.id]
  );
}