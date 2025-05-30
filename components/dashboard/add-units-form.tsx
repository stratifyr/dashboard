import {useActionState, useEffect} from "react";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {CurrencyInput} from "@/components/ui/currency-input";
import {CircleCheck} from "lucide-react";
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

type AddUnitsFormFormProps = {
  portfolio: Portfolio
  portfolioSecurity: PortfolioSecurity
  onSuccess?: () => void
}

export function AddUnitsForm({ portfolio, portfolioSecurity, onSuccess }: AddUnitsFormFormProps) {
  const schema = PortfolioSecurityUpdateSchema(
    portfolioSecurity,
    Number(portfolio.cashBalance),
    "BUY",
    undefined,
    Number(portfolioSecurity.ltp),
    undefined
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      buyQty: 1,
      buyPrice: Number(portfolioSecurity.ltp),
    },
    mode: "onChange",
  });

  const buyPrice = form.watch("buyPrice");
  const maxQty = Math.floor(Number(portfolio.cashBalance) / (buyPrice || 1));

  const updatePortfolioSecurityAction = useUpdatePortfolioSecurityAction(
    "BUY",
    portfolio,
    portfolioSecurity,
    undefined,
    buyPrice,
    undefined
  );

  const [formState, formAction, isPending] = useActionState(updatePortfolioSecurityAction, undefined);

  useEffect(() => {
    const recommendedBuyQty = portfolioSecurity.suggestions?.find((s) => s.type === "BUY")?.quantity || 1;
    const defaultBuyPrice = Number(portfolioSecurity.ltp || 0);

    form.reset({
      buyQty: recommendedBuyQty,
      buyPrice: defaultBuyPrice,
    });
  }, [portfolioSecurity, form]);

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
          name="buyQty"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bought Units</FormLabel>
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
          name="buyPrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Avg Buy Price</FormLabel>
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