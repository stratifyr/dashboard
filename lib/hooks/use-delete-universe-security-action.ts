import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {FormState} from "@/lib/types/form-state";
import {removeUniverseSecurity} from "@/lib/actions/universe-security";
import {UniverseSecurity} from "@/lib/types/portfolio-universe";

export function useDeleteUniverseSecurityAction(portfolio: Portfolio, security: UniverseSecurity) {
  return useCallback((prevState: FormState, formData: FormData) =>
      removeUniverseSecurity(prevState, formData, security.id, portfolio.id),
    [portfolio, security]
  );
}