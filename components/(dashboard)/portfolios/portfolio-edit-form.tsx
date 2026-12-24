import { useCallback } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { updatePortfolio } from "@/lib/actions/portfolio";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import { Portfolio, PortfolioUpdateSchema } from "@/lib/types/portfolio";
import { asINR } from "@/lib/utils";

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

type PortfolioEditFormProps = {
  portfolio: Portfolio;
  onSuccess?: () => void;
  showName?: boolean;
};

export function PortfolioEditForm({
  portfolio,
  onSuccess,
  showName = true,
}: PortfolioEditFormProps) {
  const updatePortfolioAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      updatePortfolio(prevState, formData, portfolio.id),
    [portfolio.id],
  );

  const [formState, formAction, isPending] = useFormAction(
    updatePortfolioAction,
    {
      onSuccess,
      successMessage: "Portfolio updated",
    },
  );

  const form = useForm<z.infer<typeof PortfolioUpdateSchema>>({
    resolver: zodResolver(PortfolioUpdateSchema),
    defaultValues: {
      name: portfolio.name,
      cashBalance: Number(portfolio.cashBalance),
    },
    mode: "onChange",
  });

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-4">
        {showName && (
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder={portfolio.name} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <FormField
          control={form.control}
          name="cashBalance"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount (₹)</FormLabel>
              <FormControl>
                <CurrencyInput
                  placeholder={asINR(Number(portfolio.cashBalance))}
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
