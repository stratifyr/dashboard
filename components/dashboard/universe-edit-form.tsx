import { useActionState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CircleCheck } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Universe, UniverseUpdateSchema } from "@/lib/types/universe";
import { FormState } from "@/lib/types/form-state";
import { editUniverse } from "@/lib/actions/universe";

type UniverseEditFormProps = {
  universe: Universe;
  onSuccess?: () => void;
};

export function UniverseEditForm({
  universe,
  onSuccess,
}: UniverseEditFormProps) {
  const schema = UniverseUpdateSchema;
  const editUniverseAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      editUniverse(prevState, formData, universe.id),
    [universe],
  );
  const [formState, formAction, isPending] = useActionState(
    editUniverseAction,
    undefined,
  );

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: universe.name,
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
          <Button
            disabled={
              !form.formState.isValid || isPending || formState?.success
            }
            type="submit"
          >
            Save
          </Button>
          {formState?.success && (
            <CircleCheck size={20} className="text-profit" />
          )}
        </div>
      </form>
    </Form>
  );
}
