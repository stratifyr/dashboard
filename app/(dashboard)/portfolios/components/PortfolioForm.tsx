'use client'

import { z } from 'zod'
import { useActionState } from 'react'
import { portfolioAction } from './createPortfolioAction'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {Universe} from "@/lib/api/universe/universe";
import {zodResolver} from "@hookform/resolvers/zod";
import {ControllerRenderProps, useForm} from "react-hook-form";
import {Form, FormField, FormControl, FormLabel, FormItem, FormMessage} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import * as React from "react";
import {Strategy} from "@/lib/api/strategy/strategy";
import {PortfolioCreate} from "@/lib/api/porfolio/portfolio";
import {CurrencyInput} from "@/components/ui/currency-input";

const formSchema = z.object({
  name: z.string()
    .min(3, {message: "Name must be at least 3 characters."}),
  universeId: z.number()
    .min(1, {message: "Please select an universe."}),
  strategyId: z.number()
    .min(1, {message: "Please select a strategy."}),
  rebalanceInterval: z.number()
    .min(2, { message: "Must be greater than 1 (T+1 settlement)." })
    .max(365, { message: "Choose a value lesser than 365" }),
  cash: z.number()
    .positive({message: "Cash must be a positive number."}),
  noOfHoldings: z.number()
    .min(1, {message: "Portfolio should have at least one stock."})
    .max(500, {message: "Portfolio should not have more than 500 stocks."}),
})

type PortfolioFormProps = {
  universes: Universe[]
  strategies: Strategy[]
}

export function PortfolioForm({ universes, strategies }: PortfolioFormProps) {
  const [formState, formAction, isPending] = useActionState(portfolioAction, undefined)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      universeId: 0,
      strategyId: 0,
      rebalanceInterval: 2,
      cash: 500000,
      noOfHoldings: 20,
    }
  })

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
                <Input placeholder="MultiAsset Portfolio" {...field} />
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
                  placeholder="2"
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
          name="cash"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cash (₹)</FormLabel>
              <FormControl>
                <CurrencyInput
                  placeholder="5,00,000"
                  field={field}/>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {formState?.message && (
          <p className="text-sm text-red-500">{formState.message}</p>
        )}
        <Button disabled={isPending} type="submit">Save Portfolio</Button>
      </form>
    </Form>
  )
}

const UniverseSelect = ({ universes, field }: { universes: Universe[], field: ControllerRenderProps<PortfolioCreate, "universeId"> }): JSX.Element => {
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
            {userUniverses.map(u => (
              <SelectItem key={u.id.toString()} value={u.id.toString()}>
                {u.name}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>By Stratifyr</SelectLabel>
            {stratifyrUniverses.map(u => (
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

const StrategySelect = ({ strategies, field }: { strategies: Strategy[], field: ControllerRenderProps<PortfolioCreate, "strategyId"> }): JSX.Element => {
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
            {userStrategies.map(s => (
              <SelectItem key={s.id.toString()} value={s.id.toString()}>
                {s.name}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>By Stratifyr</SelectLabel>
            {stratifyrStrategies.map(s => (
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
