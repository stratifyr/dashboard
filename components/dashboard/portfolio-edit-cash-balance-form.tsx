import {useActionState, useEffect, useState} from "react";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {CurrencyInput} from "@/components/ui/currency-input";
import {CircleCheck, X} from "lucide-react";
import {Button} from "@/components/ui/button";
import * as React from "react";
import {Portfolio, PortfolioUpdateSchema} from "@/lib/types/portfolio";
import {useUpdatePortfolioAction} from "@/lib/hooks/use-update-portfolio-action";
import {asINR} from "@/lib/utils";

type EditCashBalanceFormFormProps = {
  portfolio: Portfolio
  onSuccess?: () => void
}

export function EditCashBalanceForm({ portfolio, onSuccess }: EditCashBalanceFormFormProps) {
  const updatePortfolioAction = useUpdatePortfolioAction(portfolio)
  const [formState, formAction, isPending] = useActionState(updatePortfolioAction, undefined);

  const schema = PortfolioUpdateSchema(Number(portfolio.cashBalance))

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      cashBalance: Number(portfolio.cashBalance),
    },
    mode: "onChange"
  });

  useEffect(() => {
    if (formState?.success) {
      setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
  }, [formState]);

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="cashBalance"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount (₹)</FormLabel>
              <FormControl>
                <CurrencyInput placeholder={asINR(Number(portfolio.cashBalance))} field={field} />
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