import { useActionState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CircleCheck } from "lucide-react";

import { asINR } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { BuyHoldingSchema } from "@/lib/types/universe-security";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { FormState } from "@/lib/types/form-state";
import { buyHolding } from "@/lib/actions/universe-security";

type HoldingsAddUnitsFormProps = {
  portfolio: Portfolio;
  security: PortfolioHolding;
  onSuccess?: () => void;
};

export function HoldingsAddUnitsForm({
  portfolio,
  security,
  onSuccess,
}: HoldingsAddUnitsFormProps) {
  const suggestedQty =
    security.suggestions?.find((s) => s.type == "BUY")?.quantity || 1;
  const cashBalance = Number(portfolio.cashBalance);
  const ltp = Number(security.ltp);
  const prevClose = Number(security.previousClose);
  const schema = BuyHoldingSchema(cashBalance, ltp, prevClose);
  const buyHoldingAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      buyHolding(
        prevState,
        formData,
        security.universeSecurityId,
        cashBalance,
        ltp,
        prevClose,
      ),
    [security, cashBalance, ltp, prevClose],
  );
  const [formState, formAction, isPending] = useActionState(
    buyHoldingAction,
    undefined,
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      buyQty: suggestedQty,
      buyPrice: Number(security.ltp),
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (formState?.success) {
      setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
  }, [formState, onSuccess]);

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
        qty={security.quantity}
        averagePrice={Number(security.averagePrice)}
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

        {formState?.message && (
          <p className="text-sm text-red-500">{formState.message}</p>
        )}

        <div className="flex flex-row gap-2 items-center">
          <Button
            disabled={
              !form.formState.isValid || isPending || formState?.success
            }
            type="submit"
          >
            Save
          </Button>
          {formState?.success && (
            <CircleCheck size={20} className="text-profit" />
          )}
        </div>
      </form>
    </Form>
  );
}
