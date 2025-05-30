import {useActionState, useEffect} from "react";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {CurrencyInput} from "@/components/ui/currency-input";
import {CircleCheck, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import * as React from "react";
import {
  Portfolio,
  PortfolioSecurity,
  PortfolioSecurityUpdateSchema,
} from "@/lib/types/portfolio";
import {useUpdatePortfolioSecurityAction} from "@/lib/hooks/use-update-portfolio-security-action";
import {Input} from "@/components/ui/input";
import {asINR} from "@/lib/utils";
import {SecurityBlock} from "@/components/dashboard/security-block";

type SellUnitsFormFormProps = {
  portfolio: Portfolio
  portfolioSecurity: PortfolioSecurity
  onSuccess?: () => void
}

export function SellUnitsForm({ portfolio, portfolioSecurity, onSuccess }: SellUnitsFormFormProps) {
  const schema = PortfolioSecurityUpdateSchema(
    portfolioSecurity,
    Number(portfolio.cashBalance),
    "SELL",
    undefined,
    undefined,
    Number(portfolioSecurity.ltp)
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      sellQty: 1,
      sellPrice: Number(portfolioSecurity.ltp),
    },
    mode: "onChange",
  });

  const sellPrice = form.watch("sellPrice");
  const maxQty = portfolioSecurity.quantity;

  const updatePortfolioSecurityAction = useUpdatePortfolioSecurityAction(
    "SELL",
    portfolio,
    portfolioSecurity,
    undefined,
    undefined,
    sellPrice
  );

  const [formState, formAction, isPending] = useActionState(updatePortfolioSecurityAction, undefined);

  useEffect(() => {
    if (formState?.success) {
      setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
  }, [formState]);

  return (
    <Form {...form}>
      <SecurityBlock portfolio={portfolio} portfolioSecurity={portfolioSecurity}/>
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="sellQty"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sold Units</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={1}
                  max={maxQty}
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
          name="sellPrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Avg Sell Price</FormLabel>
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
          <Button disabled={isPending || formState?.success} type="submit">
            Save
          </Button>
          {formState?.success && <CircleCheck size={20} className="text-green-600" />}
        </div>
      </form>
    </Form>
  );
}
