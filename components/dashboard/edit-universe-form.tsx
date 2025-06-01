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
  BuyPortfolioSecuritySchema, EditPortfolioSecuritySchema,
  PortfolioSecurity,
} from "@/lib/types/portfolio-security";
import {useBuyPortfolioSecurityAction} from "@/lib/hooks/use-buy-holding-action";
import {useEditHoldingAction} from "@/lib/hooks/use-edit-holding-action";
import {PortfolioUniverse} from "@/lib/types/portfolio-universe";
import {UniverseUpdateSchema} from "@/lib/types/universe";
import {editUniverse} from "@/lib/actions/universe";
import {useUpdateUniverseAction} from "@/lib/hooks/use-update-universe-action";

type EditPortfolioUniverseFormProps = {
  portfolio: Portfolio
  onSuccess?: () => void
}

export function EditPortfolioUniverseForm({ portfolio, onSuccess }: EditPortfolioUniverseFormProps) {
  const schema = UniverseUpdateSchema;
  const editUniverseAction = useUpdateUniverseAction(portfolio.universeId, portfolio.id)
  const [formState, formAction, isPending] = useActionState(editUniverseAction, undefined);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: portfolio.universe.name,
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
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="MultiAsset Portfolio" {...field} />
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
