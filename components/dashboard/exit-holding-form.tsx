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

type ExitHoldingFormFormProps = {
  portfolio: Portfolio
  portfolioSecurity: PortfolioSecurity
  onSuccess?: () => void
}

export function ExitHoldingForm({ portfolio, portfolioSecurity, onSuccess }: ExitHoldingFormFormProps) {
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
      sellPrice: Number(portfolioSecurity.ltp),
      exitToCash: true,
    },
    mode: "onChange",
  });

  const sellPrice = form.watch("sellPrice");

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
          name="sellPrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Exit Price</FormLabel>
              <FormControl>
                <CurrencyInput placeholder={asINR(field.value || 0)} field={field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="exitToCash"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  type="hidden"
                  {...field}
                  value="true"
                >
                </Input>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {formState?.message && (
          <p className="text-sm text-red-500">{formState.message}</p>
        )}

        <div className="flex flex-row gap-2 items-center">
          <Button disabled={isPending || formState?.success} type="submit" variant="destructive">
            Save
          </Button>
          {formState?.success && <CircleCheck size={20} className="text-green-600" />}
        </div>
      </form>
    </Form>
  );
}
