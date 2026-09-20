import { useActionState, useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import { useOnSuccess } from "@/lib/hooks/use-on-success";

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

  useOnSuccess(formState, onSuccess, "Universe updated");

  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);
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
