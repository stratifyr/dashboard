"use client";

import { z } from "zod";
import { useActionState, useEffect } from "react";
import { createPortfolio } from "@/lib/actions/portfolio";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Universe } from "@/lib/types/universe";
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
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import * as React from "react";
import { Strategy } from "@/lib/types/strategy";
import { PortfolioCreate, PortfolioCreateSchema } from "@/lib/types/portfolio";
import { CurrencyInput } from "@/components/ui/currency-input";
import { CircleCheck } from "lucide-react";

type PortfolioFormProps = {
  universes: Universe[];
  strategies: Strategy[];
  onSuccess?: () => void;
};

export function PortfolioForm({
  universes,
  strategies,
  onSuccess,
}: PortfolioFormProps) {
  const [formState, formAction, isPending] = useActionState(
    createPortfolio,
    undefined,
  );

  const form = useForm<z.infer<typeof PortfolioCreateSchema>>({
    resolver: zodResolver(PortfolioCreateSchema),
    defaultValues: {
      name: "",
      universeId: universes[0].id,
      strategyId: strategies[0].id,
      rebalanceInterval: 5,
      noOfHoldings: 20,
      initialInvestment: 500000,
    },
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
          name="universeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Universe</FormLabel>
              <FormControl>
                <UniverseSelect universes={universes} field={field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="strategyId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Strategy</FormLabel>
              <FormControl>
                <StrategySelect strategies={strategies} field={field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="rebalanceInterval"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Rebalance Interval (Days)</FormLabel>
              <FormControl>
                <Input
                  type="number"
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
          name="initialInvestment"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Investment (₹)</FormLabel>
              <FormControl>
                <CurrencyInput placeholder="5,00,000" field={field} />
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

const UniverseSelect = ({
  universes,
  field,
}: {
  universes: Universe[];
  field: ControllerRenderProps<PortfolioCreate, "universeId">;
}) => {
  const stratifyrUniverses = universes.filter((u) => u.userId === 1);
  const userUniverses = universes.filter((u) => u.userId !== 1);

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
            {userUniverses.map((u) => (
              <SelectItem key={u.id.toString()} value={u.id.toString()}>
                {u.name}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>By Stratifyr</SelectLabel>
            {stratifyrUniverses.map((u) => (
              <SelectItem key={u.id.toString()} value={u.id.toString()}>
                {u.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Input
        type="hidden"
        name="universeId"
        value={field.value ?? ""}
        readOnly
      />
    </>
  );
};

const StrategySelect = ({
  strategies,
  field,
}: {
  strategies: Strategy[];
  field: ControllerRenderProps<PortfolioCreate, "strategyId">;
}) => {
  const stratifyrStrategies = strategies.filter((s) => s.userId === 1);
  const userStrategies = strategies.filter((s) => s.userId !== 1);

  return (
    <>
      <Select
        value={field.value?.toString()}
        onValueChange={(value) => field.onChange(Number(value))} // Convert string to number for form
      >
        <SelectTrigger className="w-[280px]">
          <SelectValue placeholder="Choose Strategy" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {userStrategies.map((s) => (
              <SelectItem key={s.id.toString()} value={s.id.toString()}>
                {s.name}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>By Stratifyr</SelectLabel>
            {stratifyrStrategies.map((s) => (
              <SelectItem key={s.id.toString()} value={s.id.toString()}>
                {s.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Input
        type="hidden"
        name="strategyId"
        value={field.value ?? ""}
        readOnly
      />
    </>
  );
};
