import { useActionState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useOnSuccess } from "@/lib/hooks/use-on-success";
import { useOnError } from "@/lib/hooks/use-on-error";

import { asINR } from "@/lib/utils";
import { updatePortfolio } from "@/lib/actions/portfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CurrencyInput } from "@/components/ui/currency-input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Portfolio, PortfolioUpdateSchema } from "@/lib/types/portfolio";
import { FormState } from "@/lib/types/form-state";

type EditPortfolioFormProps = {
  portfolio: Portfolio;
  onSuccess?: () => void;
};

export function EditPortfolioForm({
  portfolio,
  onSuccess,
}: EditPortfolioFormProps) {
  const updatePortfolioAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      updatePortfolio(prevState, formData, portfolio.id),
    [portfolio.id],
  );

  const [formState, formAction, isPending] = useActionState(
    updatePortfolioAction,
    undefined,
  );

  const form = useForm<z.infer<typeof PortfolioUpdateSchema>>({
    resolver: zodResolver(PortfolioUpdateSchema),
    defaultValues: {
      name: portfolio.name,
      cashBalance: Number(portfolio.cashBalance),
    },
    mode: "onChange",
  });

  useOnSuccess(formState, onSuccess, "Portfolio updated");
  useOnError(formState);

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-4">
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
