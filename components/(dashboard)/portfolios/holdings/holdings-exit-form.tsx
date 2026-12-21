import { useCallback } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { sellHolding } from "@/lib/actions/universe-security";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { SellHoldingSchema } from "@/lib/types/universe-security";
import { asINR } from "@/lib/utils";

import { SecurityBlock } from "@/components/(dashboard)/portfolios/security-block";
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
import { Input } from "@/components/ui/input";

type HoldingsExitFormProps = {
  portfolio: Portfolio;
  portfolioSecurity: PortfolioHolding;
  onSuccess?: () => void;
};

export function HoldingsExitForm({
  portfolio,
  portfolioSecurity,
  onSuccess,
}: HoldingsExitFormProps) {
  const schema = SellHoldingSchema(
    Number(portfolioSecurity.previousClose),
    portfolioSecurity.quantity,
  );
  const sellHoldingAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      sellHolding(
        prevState,
        formData,
        portfolioSecurity.universeSecurityId,
        Number(portfolioSecurity.previousClose),
        portfolioSecurity.quantity,
      ),
    [portfolioSecurity],
  );
  const [formState, formAction, isPending] = useFormAction(sellHoldingAction, {
    onSuccess,
    successMessage: "Holding exited",
  });

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      sellQty: portfolioSecurity.quantity,
      sellPrice: Number(portfolioSecurity.ltp),
    },
    mode: "onChange",
  });


  return (
    <Form {...form}>
      <SecurityBlock
        noOfHoldings={portfolio.strategy?.noOfHoldings}
        universeSize={portfolio.universe.size}
        zRank={portfolioSecurity.zRank}
        symbol={portfolioSecurity.symbol}
        name={portfolioSecurity.name}
        ltp={Number(portfolioSecurity.ltp)}
        prevClose={Number(portfolioSecurity.previousClose)}
        qty={portfolioSecurity.quantity}
        averagePrice={Number(portfolioSecurity.averagePrice)}
        currency={portfolioSecurity.currency}
      />
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="sellPrice"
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
        <Input
          name="sellQty"
          type="hidden"
          value={portfolioSecurity.quantity}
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
