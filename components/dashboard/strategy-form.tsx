"use client";

import { useActionState, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CircleCheck, Plus, X } from "lucide-react";

import { createStrategy } from "@/lib/actions/strategy";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormControl,
  FormItem,
  FormMessage,
  FormLabel,
} from "@/components/ui/form";
import { StrategyCreateSchema } from "@/lib/types/strategy";
import { Metric } from "@/lib/types/metric";

type StrategyFormProps = {
  metrics: Metric[];
  onSuccess?: () => void;
};

export function StrategyForm({ metrics, onSuccess }: StrategyFormProps) {
  const [formState, formAction, isPending] = useActionState(
    createStrategy,
    undefined,
  );
  const [selectedMetrics, setSelectedMetrics] = useState(metrics);

  const form = useForm<z.infer<typeof StrategyCreateSchema>>({
    resolver: zodResolver(StrategyCreateSchema),
    defaultValues: {
      name: "",
      strategyMetrics: selectedMetrics.map((m) => ({
        metricId: m.id,
        weight: 100 / selectedMetrics.length,
      })),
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

  const { setValue, watch } = form;
  const strategyMetrics = watch("strategyMetrics");

  const handleWeightChange = (index: number, weight: number) => {
    const updatedMetrics = [...strategyMetrics];
    updatedMetrics[index] = {
      ...updatedMetrics[index],
      weight,
    };

    setValue("strategyMetrics", updatedMetrics, { shouldValidate: true });
  };

  const handleRemoveMetric = (id: number) => {
    setSelectedMetrics((prev) => prev.filter((metric) => metric.id !== id));

    setValue(
      "strategyMetrics",
      strategyMetrics.filter((metric) => metric.metricId !== id),
      { shouldValidate: true },
    );
  };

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
                <Input placeholder="Momentum Rider" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="strategyMetrics"
          render={() => (
            <FormItem>
              <FormLabel>Formula</FormLabel>
              <FormControl>
                <div className="flex flex-1 flex-col max-h-[calc(100vh-220px)] overflow-y-auto mb-2">
                  {strategyMetrics.map((metric, index) => {
                    const [name, sub] = (
                      selectedMetrics.find((m) => m.id === metric.metricId)
                        ?.name || ""
                    ).split("_");
                    return (
                      <div
                        key={metric.metricId}
                        className="flex-col justify-items-center"
                      >
                        <div className="flex flex-row gap-2 items-center">
                          <Input
                            className="max-w-[4rem]"
                            min="0"
                            max="100"
                            value={metric.weight.toFixed(2)}
                            onChange={(e) =>
                              handleWeightChange(
                                index,
                                parseFloat(e.target.value),
                              )
                            }
                          />
                          <div className="flex flex-row gap-2 w-[120px] justify-between">
                            <span> % </span>
                            <span>
                              {name}
                              <sub>{sub}</sub>
                            </span>
                            <Button
                              variant="secondary"
                              className="size-5"
                              disabled={strategyMetrics.length <= 1}
                              onClick={() =>
                                handleRemoveMetric(metric.metricId)
                              }
                            >
                              <X />
                            </Button>
                          </div>
                        </div>
                        {index != strategyMetrics.length - 1 && (
                          <Plus className="m-1 text-muted-foreground" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {strategyMetrics.map((s) => (
          <input
            key={s.metricId}
            type="hidden"
            name="strategyMetrics"
            value={`{"metricId":${s.metricId},"weight":${s.weight}}`}
          />
        ))}

        {formState?.message && (
          <p className="text-sm text-red-500">{formState.message}</p>
        )}

        <div className="flex flex-row gap-2 items-center">
          <Button disabled={isPending || formState?.success} type="submit">
            Save Strategy
          </Button>
          {formState?.success && (
            <CircleCheck size={20} className="text-green-600" />
          )}
        </div>
      </form>
    </Form>
  );
}
