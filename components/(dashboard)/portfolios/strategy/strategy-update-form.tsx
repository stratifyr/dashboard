"use client";

import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, Plus, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { updateStrategy } from "@/lib/actions/strategy";
import { useFormAction } from "@/lib/hooks/use-form-action";
import { FormState } from "@/lib/types/form-state";
import { Metric } from "@/lib/types/metric";
import {
  Strategy,
  StrategyMetric,
  StrategyUpdateSchema,
} from "@/lib/types/strategy";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type StrategyUpdateFormProps = {
  strategy: Strategy;
  metrics: Metric[];
  onSuccess?: () => void;
};

export function UpdateStrategyForm({
  strategy,
  metrics,
  onSuccess,
}: StrategyUpdateFormProps) {
  const editStrategyAction = useCallback(
    (prevState: FormState, formData: FormData) =>
      updateStrategy(prevState, formData, strategy.id, strategy.portfolioId),
    [strategy],
  );
  const [formState, formAction, isPending] = useFormAction(editStrategyAction, {
    onSuccess,
    successMessage: "Strategy updated",
    showErrorToast: false,
  });
  const [selectedMetrics, setSelectedMetrics] = useState<StrategyMetric[]>(
    strategy.strategyMetrics,
  );
  const [tempWeight, setTempWeight] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const inputDebounceRef = useRef<NodeJS.Timeout | null>(null);

  const strategyMetricIds = selectedMetrics.map((m) => m.metricId);
  const availableMetrics = metrics.filter(
    (m) => !strategyMetricIds.includes(m.id),
  );

  const form = useForm<z.infer<typeof StrategyUpdateSchema>>({
    resolver: zodResolver(StrategyUpdateSchema),
    defaultValues: {
      name: strategy.name,
      rebalanceInterval: strategy.rebalanceInterval,
      noOfHoldings: strategy.noOfHoldings,
      strategyMetrics: selectedMetrics.map((m) => ({
        metricId: m.metricId,
        weight: m.weight,
      })),
    },
    mode: "onChange",
  });

  useEffect(() => {
    return () => {
      if (inputDebounceRef.current) {
        clearTimeout(inputDebounceRef.current);
      }
    };
  }, []);

  const { setValue, watch } = form;
  const strategyMetrics = watch("strategyMetrics");

  const handleWeightChange = (index: number, weight: number) => {
    const updatedMetrics = [...strategyMetrics];
    updatedMetrics[index] = { ...updatedMetrics[index], weight };
    setValue("strategyMetrics", updatedMetrics, { shouldValidate: true });
  };

  const handleRemoveMetric = (id: number) => {
    const updatedMetrics = strategyMetrics.filter(
      (metric) => metric.metricId !== id,
    );
    setSelectedMetrics((prev) =>
      prev.filter((metric) => metric.metricId !== id),
    );
    setValue("strategyMetrics", updatedMetrics, { shouldValidate: true });
  };

  const handleAddMetric = (metric: Metric) => {
    if (strategyMetricIds.includes(metric.id)) return;

    const newMetric: StrategyMetric = {
      id: 0,
      metricId: metric.id,
      name: metric.name,
      type: metric.type,
      period: metric.period,
      indicator: metric.indicator,
      weight: 0,
    };

    setSelectedMetrics((prev) => [...prev, newMetric]);
    setValue(
      "strategyMetrics",
      [...strategyMetrics, { metricId: newMetric.metricId, weight: 0 }],
      { shouldValidate: true },
    );
  };

  return (
    <>
      <Form {...form}>
        <form action={formAction} className="space-y-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="noOfHoldings"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>No. of Holdings</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      max={500}
                      placeholder="20"
                      {...field}
                      onChange={(e) =>
                        field.onChange(numberInputValue(e.target.valueAsNumber))
                      }
                      onKeyDown={blockInvalidNumberKeys}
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
                <FormItem>
                  <FormLabel>Rebalance Interval (Days)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={2}
                      max={365}
                      placeholder="5"
                      {...field}
                      onChange={(e) =>
                        field.onChange(numberInputValue(e.target.valueAsNumber))
                      }
                      onKeyDown={blockInvalidNumberKeys}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="strategyMetrics"
            render={() => (
              <FormItem>
                <FormLabel>Formula</FormLabel>
                <span className="text-muted-foreground text-sm">
                  The sum of weights must sum up to 100%
                </span>
                <div className="flex justify-center my-2">
                  <AddMetricsComboboxDemo
                    metrics={availableMetrics}
                    onAddMetricAction={handleAddMetric}
                  />
                </div>
                <FormControl>
                  <div className="flex flex-1 flex-col max-h-[45dvh] overflow-y-auto mb-2">
                    {strategyMetrics.map((metric, index) => {
                      const [name, sub] = (
                        selectedMetrics.find(
                          (m) => m.metricId === metric.metricId,
                        )?.name || ""
                      ).split("_");
                      return (
                        <div
                          key={metric.metricId}
                          className="flex-col justify-items-center"
                        >
                          <div className="flex flex-row items-center gap-2">
                            <Input
                              className="max-w-[5rem] shrink-0"
                              min={1}
                              inputMode="decimal"
                              max={100}
                              value={
                                tempWeight !== null && index === editingIndex
                                  ? tempWeight
                                  : metric.weight.toFixed(2)
                              }
                              onChange={(e) => {
                                setEditingIndex(index);
                                setTempWeight(e.target.value);

                                // Debounce logic
                                if (inputDebounceRef.current) {
                                  clearTimeout(inputDebounceRef.current);
                                }
                                inputDebounceRef.current = setTimeout(() => {
                                  const parsedValue = parseFloat(
                                    e.target.value,
                                  );
                                  if (!isNaN(parsedValue)) {
                                    handleWeightChange(index, parsedValue);
                                  }
                                  setTempWeight(null);
                                  setEditingIndex(null);
                                }, 500); // Adjust delay as needed
                              }}
                              onBlur={() => {
                                // Trigger final update on blur
                                if (tempWeight !== null) {
                                  const parsedValue = parseFloat(tempWeight);
                                  if (!isNaN(parsedValue)) {
                                    handleWeightChange(index, parsedValue);
                                  }
                                  setTempWeight(null);
                                  setEditingIndex(null);
                                }
                              }}
                            />
                            <div className="flex min-w-0 flex-1 flex-row items-center justify-between gap-2 sm:w-[120px] sm:flex-none">
                              <span> % </span>
                              <span className="min-w-0 truncate">
                                {name}
                                <sub>{sub}</sub>
                              </span>
                              <Button
                                variant="secondary"
                                className="size-5 shrink-0"
                                disabled={strategyMetrics.length <= 1}
                                onClick={() =>
                                  handleRemoveMetric(metric.metricId)
                                }
                              >
                                <X />
                              </Button>
                            </div>
                          </div>
                          {index !== strategyMetrics.length - 1 && (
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
            <p className="text-sm text-destructive">{formState.message}</p>
          )}
          <div className="flex items-center gap-4">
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
    </>
  );
}

type AddMetricsComboboxDemoProps = {
  metrics: Metric[];
  onAddMetricAction: (metric: Metric) => void;
};

export function AddMetricsComboboxDemo({
  metrics,
  onAddMetricAction,
}: AddMetricsComboboxDemoProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Filter metrics based on search
  const filteredMetrics = useMemo(() => {
    if (!search.trim()) return metrics;
    return metrics.filter((m) =>
      m.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [metrics, search]);

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open}>
          <Plus /> Add More Metrics
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[180px] p-0" align="center">
        <Command>
          <CommandInput
            placeholder="Search metrics..."
            value={search}
            onValueChange={(text) => setSearch(text)}
            autoFocus
          />
          <CommandList className="max-h-60">
            <CommandEmpty>No metrics found.</CommandEmpty>
            <CommandGroup>
              {filteredMetrics.map((m) => (
                <CommandItem
                  key={m.id}
                  value={m.name}
                  className="text-sm px-1 py-0.5"
                  onSelect={() => {
                    onAddMetricAction(m);
                    setSearch("");
                    setOpen(false);
                  }}
                >
                  {m.name.replaceAll("_", "")}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function numberInputValue(valueAsNumber: number): number | "" {
  return Number.isNaN(valueAsNumber) ? "" : valueAsNumber;
}

function blockInvalidNumberKeys(e: KeyboardEvent<HTMLInputElement>) {
  if (["-", "+", "e", "E"].includes(e.key)) {
    e.preventDefault();
  }
}
