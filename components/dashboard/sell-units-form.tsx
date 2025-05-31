import {useActionState, useEffect} from "react";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {CurrencyInput} from "@/components/ui/currency-input";
import {CircleCheck, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import * as React from "react";
import {Portfolio} from "@/lib/types/portfolio";
import {Input} from "@/components/ui/input";
import {asINR} from "@/lib/utils";
import {SecurityBlock} from "@/components/dashboard/security-block";
import {useSellPortfolioSecurityAction} from "@/lib/hooks/use-sell-holding-action";
import {PortfolioSecurity, SellPortfolioSecuritySchema} from "@/lib/types/portfolio-security";

type SellUnitsFormProps = {
  portfolio: Portfolio
  portfolioSecurity: PortfolioSecurity
  onSuccess?: () => void
}

export function SellUnitsForm({ portfolio, portfolioSecurity, onSuccess }: SellUnitsFormProps) {
  const schema = SellPortfolioSecuritySchema(portfolioSecurity);
  const sellPortfolioSecurityAction = useSellPortfolioSecurityAction(portfolio, portfolioSecurity);
  const [formState, formAction, isPending] = useActionState(sellPortfolioSecurityAction, undefined);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      sellQty: 1,
      sellPrice: Number(portfolioSecurity.ltp),
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (formState?.success) {
      setTimeout(() => {onSuccess?.()}, 100);
    }
  }, [formState]);

  return (
    <Form {...form}>
      <SecurityBlock
        portfolio={portfolio}
        zRank={portfolioSecurity.zRank}
        symbol={portfolioSecurity.symbol}
        name={portfolioSecurity.name}
        ltp={Number(portfolioSecurity.ltp)}
        prevClose={Number(portfolioSecurity.marketData.close)}
        qty={portfolioSecurity.quantity}
        averagePrice={Number(portfolioSecurity.averagePrice)}
      />
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="sellQty"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Units</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={portfolioSecurity.quantity}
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
          name="sellPrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sell Price (₹)</FormLabel>
              <FormControl>
                <CurrencyInput placeholder={asINR(field.value || 0)} field={field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {formState?.message && (
          <p className="text-sm text-red-500">{formState.message}</p>
        )}

        <div className="flex flex-row gap-2 items-center">
          <Button disabled={!form.formState.isValid || isPending || formState?.success} type="submit">
            Save
          </Button>
          {formState?.success && <CircleCheck size={20} className="text-green-600" />}
        </div>
      </form>
    </Form>
  );
}
