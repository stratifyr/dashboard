"use client";

import { z } from "zod";
import { useActionState, useEffect, useRef } from "react";
import { createPortfolio } from "@/lib/actions/portfolio";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { ControllerRenderProps, useForm } from "react-hook-form";
import {
  Form,
  FormField,
  FormControl,
  FormLabel,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import * as React from "react";
import { PortfolioCreate, PortfolioCreateSchema } from "@/lib/types/portfolio";
import { toast } from "sonner";
import { Index } from "@/lib/types";

type PortfolioFormProps = {
  indices: Index[];
  onSuccess?: () => void;
};

export function PortfolioForm({ indices, onSuccess }: PortfolioFormProps) {
  const [formState, formAction, isPending] = useActionState(
    createPortfolio,
    undefined,
  );

  const form = useForm<z.infer<typeof PortfolioCreateSchema>>({
    resolver: zodResolver(PortfolioCreateSchema),
    defaultValues: {
      name: "",
      indexId: indices[0].id,
      rebalanceInterval: 5,
      noOfHoldings: 20,
      cashBalance: 500000,
    },
  });

  const toastShownRef = useRef(false);

  useEffect(() => {
    if (formState?.success && !toastShownRef.current) {
      toastShownRef.current = true;
      toast.success("Portfolio created");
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
      <form action={formAction} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Largecap Stars" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="indexId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Universe</FormLabel>
              <FormControl>
                <UniverseSelect universes={indices} field={field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="noOfHoldings"
          render={({ field }) => (
            <FormItem>
              <FormLabel>No. of Holdings</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="20"
                  {...field}
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="rebalanceInterval"
          render={({ field }) => (
            <FormItem className="p-0 m-0">
              {/*<FormLabel>Rebalance Interval (Days)</FormLabel>*/}
              <FormControl>
                <Input
                  type="hidden"
                  placeholder="5"
                  {...field}
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="cashBalance"
          render={({ field }) => (
            <FormItem className="p-0 m-0">
              {/*<FormLabel>Investment (₹)</FormLabel>*/}
              <FormControl>
                <Input
                  type="hidden"
                  placeholder="500000"
                  {...field}
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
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

const UniverseSelect = ({
  universes,
  field,
}: {
  universes: Index[];
  field: ControllerRenderProps<PortfolioCreate, "indexId">;
}) => {
  return (
    <>
      <Select
        value={field.value.toString()}
        onValueChange={(value) => field.onChange(Number(value))} // Convert string to number for form
      >
        <SelectTrigger className="w-[280px]">
          <SelectValue placeholder="Choose Universe" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {universes.map((u) => (
              <SelectItem key={u.id.toString()} value={u.id.toString()}>
                {u.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Input type="hidden" name="indexId" value={field.value ?? ""} readOnly />
    </>
  );
};
