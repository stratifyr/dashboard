import { useActionState, useCallback, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { notFound } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ReplaceIcon } from "lucide-react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { asINR } from "@/lib/utils";
import { SecurityBlock } from "@/components/dashboard/security-block";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Button } from "@/components/ui/button";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { ReplaceHoldingSchema } from "@/lib/types/universe-security";
import { UniverseSecurity } from "@/lib/types/universe-security";
import { FormState } from "@/lib/types/form-state";
import { replaceHolding } from "@/lib/actions/universe-security";

type HoldingsReplaceFormProps = {
  portfolio: Portfolio;
  security: PortfolioHolding;
  securities: UniverseSecurity[];
  onSuccess?: () => void;
};

export function HoldingsReplaceForm({
  portfolio,
  security,
  securities,
  onSuccess,
}: HoldingsReplaceFormProps) {
  const replacementID = security.suggestions?.find(
    (s) => s.type == "REPLACE",
  )?.replacementId;
  const replacement = securities.find((s) => s.id == replacementID);
  const replacementQty = security.suggestions?.find(
    (s) => s.type == "REPLACE",
  )?.quantity;

  if (!replacement) notFound();

  const cashBalance = Number(portfolio.cashBalance);
  const holdingPrevClose = Number(security.previousClose);
  const replacementPrevClose = Number(replacement.previousClose);
  const schema = ReplaceHoldingSchema(
    cashBalance,
    holdingPrevClose,
    security.quantity,
    replacementPrevClose,
  );
  const replaceHoldingAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      replaceHolding(
        prevState,
        formData,
        security.universeSecurityId,
        replacement.id,
        cashBalance,
        holdingPrevClose,
        security.quantity,
        replacementPrevClose,
      ),
    [
      security,
      replacement,
      cashBalance,
      holdingPrevClose,
      replacementPrevClose,
    ],
  );
  const [formState, formAction, isPending] = useActionState(
    replaceHoldingAction,
    undefined,
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      exitPrice: Number(security.ltp),
      replacementId: replacementID,
      replacementQty: replacementQty,
      replacementPrice: Number(replacement.ltp),
    },
    mode: "onChange",
  });

  const toastShownRef = useRef(false);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      toast.success("Holding replaced");
      setTimeout(() => {
        onSuccess?.();
      }, 100);
    }
  }, [formState, onSuccess]);

  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);
    }
  }, [formState]);

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-4">
        <SecurityBlock
          noOfHoldings={portfolio.strategy?.noOfHoldings}
          universeSize={portfolio.universe.size}
          zRank={security.zRank}
          symbol={security.symbol}
          name={security.name}
          ltp={Number(security.ltp)}
          prevClose={Number(security.previousClose)}
          qty={security.quantity}
          averagePrice={Number(security.averagePrice)}
        />
        <FormField
          control={form.control}
          name="exitPrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Exit Price (₹)</FormLabel>
              <FormControl>
                <CurrencyInput
                  placeholder={asINR(field.value || 0)}
                  field={field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormLabel className="flex justify-center items-center p-2">
          <ReplaceIcon className="h-6 w-6 text-gray-600" />
        </FormLabel>
        <SecurityBlock
          noOfHoldings={portfolio.strategy?.noOfHoldings}
          universeSize={portfolio.universe.size}
          zRank={replacement.zRank}
          symbol={replacement.symbol}
          name={replacement.name}
          ltp={Number(replacement.ltp)}
          prevClose={Number(replacement.previousClose)}
        />
        <FormField
          control={form.control}
          name="replacementQty"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Units</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={1}
                  {...field}
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="replacementPrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Buy Price (₹)</FormLabel>
              <FormControl>
                <CurrencyInput
                  placeholder={asINR(field.value || 0)}
                  field={field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-row gap-2 items-center">
          <Button
            disabled={
              !form.formState.isValid || isPending || formState?.success
            }
            type="submit"
          >
            Save
          </Button>
        </div>
      </form>
    </Form>
  );
}
