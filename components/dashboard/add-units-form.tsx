import {useActionState, useEffect} from "react";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {CurrencyInput} from "@/components/ui/currency-input";
import {CircleCheck} from "lucide-react";
import {Button} from "@/components/ui/button";
import * as React from "react";
import {Portfolio} from "@/lib/types/portfolio";
import {Input} from "@/components/ui/input";
import {asINR} from "@/lib/utils";
import {SecurityBlock} from "@/components/dashboard/security-block";
import {
  BuyPortfolioSecuritySchema,
  PortfolioSecurity,
} from "@/lib/types/portfolio-security";
import {useBuyPortfolioSecurityAction} from "@/lib/hooks/use-buy-holding-action";

type AddUnitsFormFormProps = {
  portfolio: Portfolio
  security: PortfolioSecurity
  onSuccess?: () => void
}

export function AddUnitsForm({ portfolio, security, onSuccess }: AddUnitsFormFormProps) {
  const suggestedQty = security.suggestions?.find((s)=>s.type=="BUY")?.quantity || 1
  const schema = BuyPortfolioSecuritySchema(portfolio, security);
  const buyPortfolioSecurityAction = useBuyPortfolioSecurityAction(portfolio, security);
  const [formState, formAction, isPending] = useActionState(buyPortfolioSecurityAction, undefined);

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
      setTimeout(() => {onSuccess?.()}, 100);
    }
  }, [formState]);

  return (
    <Form {...form}>
      <SecurityBlock
        portfolio={portfolio}
        zRank={security.zRank}
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.marketData.close)}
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
