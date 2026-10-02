"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CircleCheck, Plus, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useOnSuccess } from "@/lib/hooks/use-on-success";
import {
  Form,
  FormField,
  FormControl,
  FormItem,
  FormMessage,
  FormLabel,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Metric } from "@/lib/types/metric";
import {
  Strategy,
  StrategyMetric,
  StrategyUpdateSchema,
} from "@/lib/types/strategy";
import { FormState } from "@/lib/types/form-state";
import { updateStrategy } from "@/lib/actions/strategy";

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
  const [formState, formAction, isPending] = useActionState(
    editStrategyAction,
    undefined,
  );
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
      strategyMetrics: selectedMetrics.map((m) => ({
        metricId: m.metricId,
        weight: m.weight,
      })),
    },
    mode: "onChange",
  });

  useOnSuccess(formState, onSuccess, "Strategy updated");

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
                  <div className="flex flex-1 flex-col max-h-[calc(100dvh-220px)] overflow-y-auto mb-2">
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
                          <div className="flex flex-row gap-2 items-center">
                            <Input
                              className="max-w-[5rem]"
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
            <p className="text-sm text-red-500">{formState.message}</p>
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
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open}>
          <Plus /> Add More Metrics
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-h-60 overflow-y-auto w-[185px] p-0">
        <Command>
          <CommandInput
            placeholder="Search metrics..."
            value={search}
            onValueChange={(text) => setSearch(text)}
            autoFocus
          />
          <CommandList>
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
