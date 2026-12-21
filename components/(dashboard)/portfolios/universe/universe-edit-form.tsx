import { useCallback } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { editUniverse } from "@/lib/actions/universe";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import { Universe, UniverseUpdateSchema } from "@/lib/types/universe";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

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
  const [formState, formAction, isPending] = useFormAction(editUniverseAction, {
    onSuccess,
    successMessage: "Universe updated",
  });

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: universe.name,
    },
    mode: "onChange",
  });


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
