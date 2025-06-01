'use client'

import { z } from 'zod'
import {useActionState, useEffect, useState} from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {zodResolver} from "@hookform/resolvers/zod";
import {useForm} from "react-hook-form";
import {Form, FormField, FormControl, FormItem, FormMessage, FormLabel} from "@/components/ui/form";
import * as React from "react";
import {CircleCheck, Droplet, Gauge, Plus, TrendingUp, TrendingUpDown, X} from "lucide-react";
import {Metric} from "@/lib/types/metric";
import {createStrategy, updateStrategy} from "@/lib/actions/strategy";
import {Strategy, StrategyCreateSchema} from "@/lib/types/strategy";
import {useUpdateStrategyAction} from "@/lib/hooks/use-update-strategy-action";
import {Portfolio} from "@/lib/types/portfolio";
import {notFound} from "next/navigation";
import {Badge} from "@/components/ui/badge";

type StrategyUpdateFormProps = {
  portfolio: Portfolio
  metrics: Metric[]
  onSuccess?: () => void
}

export function UpdateStrategyForm({ portfolio, metrics, onSuccess }: StrategyUpdateFormProps) {
  const editStrategyAction = useUpdateStrategyAction(portfolio.strategyId, portfolio.id);
  const [formState, formAction, isPending] = useActionState(editStrategyAction, undefined);
  const [selectedMetrics, setSelectedMetrics] = useState(portfolio.strategy.metrics);

  const form = useForm<z.infer<typeof StrategyCreateSchema>>({
    resolver: zodResolver(StrategyCreateSchema),
    defaultValues: {
      name: portfolio.strategy.name,
      strategyMetrics: selectedMetrics.map((m) => ({ metricId: m.id, weight: Number(m.weight) })),
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (formState?.success) {
      setTimeout(() => {
        onSuccess?.();
      }, 500);
    }
  }, [formState]);

  const { setValue, watch } = form;
  const strategyMetrics = watch("strategyMetrics");

  const handleWeightChange = (index: number, weight: number) => {
    const updatedMetrics = [...strategyMetrics];
    updatedMetrics[index] = { ...updatedMetrics[index], weight };
    setValue("strategyMetrics", updatedMetrics, { shouldValidate: true });
  };

  const handleRemoveMetric = (id: number) => {
    setSelectedMetrics((prev) => prev.filter((metric) => metric.id !== id));
    setValue(
      "strategyMetrics",
      strategyMetrics.filter((metric) => metric.metricId !== id),
      { shouldValidate: true }
    );
  };

  const typeMap: Record<string, string> = {
    SMA: "Simple Moving Average",
    EMA: "Exponential Moving Average",
    RSI: "Relative Strength Index",
    ROC: "Rate of Change",
    ATR: "Average True Range",
    VMA: "Volume Moving Average",
  };

  const indicatorIcons: Record<string, JSX.Element> = {
    Trend: <TrendingUp className="h-4 w-4" />,
    Momentum: <Gauge className="h-4 w-4" />,
    Volume: <Droplet className="h-4 w-4" />,
    Volatility: <TrendingUpDown className="h-4 w-4" />,
  };

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-6">
        <Input name="name" value={portfolio.strategy.name} className="hidden" />

        <div className="space-y-4 max-h-[calc(100vh-100px)] overflow-y-auto">
          {strategyMetrics.map((metric, index) => {
            const metricDetails = selectedMetrics.find((m) => m.id === metric.metricId);

            if (!metricDetails) {
              return (
                <div key={metric.metricId} className="text-sm text-red-500">
                  Unable to fetch details for metric ID: {metric.metricId}.
                </div>
              );
            }

            const [name, sub] = metricDetails.name.split("_");
            const explanation = `${typeMap[metricDetails.type]} for the last ${metricDetails.period} trading days`;

            return (
              <div
                key={metric.metricId}
                className="flex items-center gap-4 p-4"
              >
                <div className="flex-1">
                  <div className="flex flex-row gap-2">
                    <span className="text-sm font-medium">{name}{sub && <sub className="ml-1 text-xs text-gray-500">{sub}</sub>}</span>
                    <Badge variant="outline" className="flex items-center gap-1 text-xs">
                      {metricDetails.indicator}
                      {indicatorIcons[metricDetails.indicator] || null}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{explanation}</p>
                </div>

                <Input
                  type="number"
                  className="w-20 text-center"
                  min="0"
                  max="100"
                  value={metric.weight.toFixed(2)}
                  onChange={(e) => handleWeightChange(index, parseFloat(e.target.value))}
                />
                <span>%</span>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleRemoveMetric(metric.metricId)}
                  disabled={strategyMetrics.length <= 1}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>

        {formState?.message && (
          <p className="text-sm text-red-500">{formState.message}</p>
        )}

        <div className="flex items-center gap-4">
          <Button disabled={isPending || formState?.success} type="submit">
            Save Strategy
          </Button>
          {formState?.success && <CircleCheck size={20} className="text-green-600" />}
        </div>
      </form>
    </Form>
  );
}
