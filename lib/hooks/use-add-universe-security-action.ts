import {Portfolio} from "@/lib/types/portfolio";
import {useCallback} from "react";
import {FormState} from "@/lib/types/form-state";
import {createUniverseSecurity} from "@/lib/actions/universe-security";
import {Security} from "@/lib/types/security";

export function useAddUniverseSecurityAction(portfolio: Portfolio, security: Security) {
  return useCallback((prevState: FormState, formData: FormData) =>
      createUniverseSecurity(prevState, formData, portfolio.universeId, security.id, portfolio.id),
    [portfolio, security]
  );
}