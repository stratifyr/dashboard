import { useActionState, useCallback } from "react";

import { Button } from "@/components/ui/button";
import { useOnSuccess } from "@/lib/hooks/use-on-success";
import { useOnError } from "@/lib/hooks/use-on-error";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { buyHolding } from "@/lib/actions/universe-security";
import { Portfolio } from "@/lib/types/portfolio";
import {
  BuyHoldingSchema,
  UniverseSecurity,
} from "@/lib/types/universe-security";
import { FormState } from "@/lib/types/form-state";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { asINR } from "@/lib/utils";

type HoldingsAddFormProps = {
  portfolio: Portfolio;
  security: UniverseSecurity;
  onSuccess?: () => void;
};

export function HoldingsAddForm({
  portfolio,
  security,
  onSuccess,
}: HoldingsAddFormProps) {
  const idealAlloc =
    (1 / portfolio.strategy.noOfHoldings) *
    (portfolio.marketValue + portfolio.cashBalance);

  // ideal quantity needed to match the ideal allocation
  let suggestedQty = Math.floor(
    idealAlloc / (security.ltp * security.forexRate),
  );

  const possibleQty = Math.floor(
    portfolio.cashBalance / (security.ltp * security.forexRate),
  );
  if (suggestedQty > possibleQty) {
    suggestedQty = possibleQty;
  }

  const schema = BuyHoldingSchema(
    portfolio.cashBalance,
    security.ltp,
    security.previousClose,
  );
  const buyHoldingAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      buyHolding(
        prevState,
        formData,
        security.id,
        portfolio.cashBalance,
        security.ltp,
        security.previousClose,
      ),
    [security, portfolio],
  );

  const [formState, formAction, isPending] = useActionState(
    buyHoldingAction,
    undefined,
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      buyQty: suggestedQty,
      buyPrice: security.ltp,
    },
    mode: "onChange",
  });

  useOnSuccess(formState, onSuccess, "Holding added");
  useOnError(formState);

  return (
    <Form {...form}>
      <SecurityBlock
        noOfHoldings={portfolio.strategy?.noOfHoldings}
        universeSize={portfolio.universe.size}
        zRank={security.zRank}
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.previousClose)}
        currency={security.currency}
      />
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="buyQty"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Units</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  {...field}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === "" ? 0 : Number(value));
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="buyPrice"
          render={({ field }) => (
            <FormItem>
              {security.currency === "USD" ? (
                <FormLabel>Buy Price ($)</FormLabel>
              ) : (
                <FormLabel>Buy Price (₹)</FormLabel>
              )}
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
          <Button disabled={isPending || formState?.success} type="submit">
            Confirm
          </Button>
        </div>
      </form>
    </Form>
  );
}
