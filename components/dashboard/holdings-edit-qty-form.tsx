import { useActionState, useCallback, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { asINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { CurrencyInput } from "@/components/ui/currency-input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { EditUniverseSecuritySchema } from "@/lib/types/universe-security";
import { FormState } from "@/lib/types/form-state";
import { editUniverseSecurity } from "@/lib/actions/universe-security";

type HoldingsEditFormProps = {
  security: PortfolioHolding;
  portfolio?: Portfolio;
  onSuccess?: () => void;
};

export function HoldingsEditForm({
  security,
  portfolio,
  onSuccess,
}: HoldingsEditFormProps) {
  const schema = EditUniverseSecuritySchema;
  const editHoldingAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      editUniverseSecurity(prevState, formData, security.universeSecurityId),
    [security],
  );
  const [formState, formAction, isPending] = useActionState(
    editHoldingAction,
    undefined,
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      quantity: security.quantity,
      averagePrice: Number(security.averagePrice),
    },
    mode: "onChange",
  });

  const toastShownRef = useRef(false);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      toast.success("Holding updated");
      setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
  }, [formState, onSuccess]);

  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);
    }
  }, [formState]);

  return (
    <Form {...form}>
      <SecurityBlock
        noOfHoldings={portfolio?.strategy?.noOfHoldings}
        universeSize={portfolio?.universe.size}
        zRank={security.zRank}
        symbol={security.symbol}
        name={security.name}
        ltp={Number(security.ltp)}
        prevClose={Number(security.previousClose)}
        qty={security.quantity}
        averagePrice={Number(security.averagePrice)}
      />
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="quantity"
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
          name="averagePrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Average Price (₹)</FormLabel>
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

        <p className="text-sm text-gray-600">
          Please note that directly editing holdings could affect calculations.
          Use this option only if you are prepared to align the cash balance
          later.
        </p>

        <div className="flex flex-row gap-2 items-center">
          <Button
            disabled={
              !form.formState.isValid || isPending || formState?.success
            }
            type="submit"
            variant="destructive"
          >
            Yes, Proceed
          </Button>
        </div>
      </form>
    </Form>
  );
}
