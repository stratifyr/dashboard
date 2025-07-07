import { useActionState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CircleCheck } from "lucide-react";

import { updatePortfolio } from "@/lib/actions/portfolio";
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
import { Portfolio, PortfolioUpdateSchema } from "@/lib/types/portfolio";
import { FormState } from "@/lib/types/form-state";

type AddFundsFormFormProps = {
  portfolio: Portfolio;
  onSuccess?: () => void;
};

export function AddFundsForm({ portfolio, onSuccess }: AddFundsFormFormProps) {
  const updatePortfolioAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      updatePortfolio(
        prevState,
        formData,
        portfolio.id,
        Number(portfolio.cashBalance),
      ),
    [portfolio.id, portfolio.cashBalance],
  );
  const [formState, formAction, isPending] = useActionState(
    updatePortfolioAction,
    undefined,
  );

  const schema = PortfolioUpdateSchema(Number(portfolio.cashBalance));

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      addFunds: 10000,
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
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="addFunds"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount (₹)</FormLabel>
              <FormControl>
                <CurrencyInput placeholder="10,000" field={field} />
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
            Add
          </Button>
          {formState?.success && (
            <CircleCheck size={20} className="text-green-600" />
          )}
        </div>
      </form>
    </Form>
  );
}
