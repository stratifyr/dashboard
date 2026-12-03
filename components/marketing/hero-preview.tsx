"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const rules = [
  { label: "Universe", value: "NIFTY 100" },
  { label: "Entry", value: "12M return > 0" },
  { label: "Weighting", value: "Equal" },
  { label: "Rebalance", value: "Monthly" },
  { label: "Exit", value: "Rank > 30" },
];

const ruleStats = [
  { label: "Scanned", value: "100" },
  { label: "Selected", value: "24" },
  { label: "Overrides", value: "0" },
  { label: "Drift", value: "0.4%" },
];

const sectors = [
  { name: "Financials", weight: 28, tone: "bg-foreground" },
  { name: "IT", weight: 22, tone: "bg-foreground/70" },
  { name: "Energy", weight: 18, tone: "bg-foreground/50" },
  { name: "Consumer", weight: 16, tone: "bg-foreground/30" },
  { name: "Other", weight: 16, tone: "bg-foreground/15" },
];

const allocationStats = [
  { label: "Holdings", value: "24" },
  { label: "Largest", value: "6.1%" },
  { label: "Cash", value: "2.0%" },
  { label: "Sectors", value: "11" },
];

const curve = [22, 30, 26, 38, 35, 48, 44, 56, 52, 66, 61, 74, 70, 82, 78, 90];

const backtestStats = [
  { label: "Window", value: "6Y" },
  { label: "Rebalances", value: "72" },
  { label: "Universe", value: "100" },
];

export function HeroPreview() {
  return (
    <Tabs defaultValue="rules" className="mx-auto mt-14 w-full max-w-5xl gap-0">
      <Card className="gap-0 overflow-hidden py-0 text-left shadow-sm">
        <CardHeader className="p-0">
          <div className="flex items-center justify-between gap-4 border-b px-5 py-3">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              <span className="flex items-center gap-1.5" aria-hidden>
                <span className="size-2 rounded-full bg-muted-foreground/30" />
                <span className="size-2 rounded-full bg-muted-foreground/30" />
                <span className="size-2 rounded-full bg-muted-foreground/30" />
              </span>
              preview.strategy
            </div>
            <Badge
              variant="secondary"
              className="font-mono text-[10px] uppercase tracking-[0.14em]"
            >
              Sample
            </Badge>
          </div>

          <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle className="font-mono text-sm">momentum.rule</CardTitle>
              <CardDescription>
                Large cap · monthly rebalance
              </CardDescription>
            </div>
            <TabsList aria-label="Strategy preview" className="h-8">
              <TabsTrigger value="rules" className="px-3 text-xs">
                Rules
              </TabsTrigger>
              <TabsTrigger value="allocation" className="px-3 text-xs">
                Allocation
              </TabsTrigger>
              <TabsTrigger value="backtest" className="px-3 text-xs">
                Backtest
              </TabsTrigger>
            </TabsList>
          </div>
        </CardHeader>

        <CardContent className="px-5">
          <TabsContent value="rules">
            <div className="grid gap-8 py-6 md:grid-cols-[1.15fr_0.85fr] md:gap-10">
              <dl className="flex flex-col gap-2 font-mono text-xs">
                {rules.map((rule) => (
                  <div
                    key={rule.label}
                    className="flex items-baseline justify-between gap-4 border-b border-dashed pb-2 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-muted-foreground">{rule.label}</dt>
                    <dd className="text-right">{rule.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="grid grid-cols-2 gap-3">
                {ruleStats.map((stat) => (
                  <Stat key={stat.label} {...stat} />
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="allocation">
            <div className="grid gap-8 py-6 md:grid-cols-[1.1fr_0.9fr] md:gap-10">
              <div className="flex flex-col gap-5">
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    <span>Target weights</span>
                    <span>100%</span>
                  </div>
                  <div className="mt-3 flex h-3 overflow-hidden rounded-full border bg-muted">
                    {sectors.map((sector) => (
                      <span
                        key={sector.name}
                        className={sector.tone}
                        style={{ width: `${sector.weight}%` }}
                      />
                    ))}
                  </div>
                </div>

                <ul className="grid gap-2 sm:grid-cols-2">
                  {sectors.map((sector) => (
                    <li
                      key={sector.name}
                      className="flex items-center justify-between gap-3 border-b pb-2 font-mono text-xs last:border-b-0"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={cn("size-2 rounded-sm", sector.tone)}
                        />
                        {sector.name}
                      </span>
                      <span className="text-muted-foreground">
                        {sector.weight}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {allocationStats.map((stat) => (
                  <Stat key={stat.label} {...stat} />
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="backtest">
            <div className="flex flex-col gap-6 py-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  <span>Relative equity curve</span>
                  <span>Illustrative</span>
                </div>
                <div
                  className="flex h-40 items-end gap-1.5 border-b pb-1"
                  aria-hidden
                >
                  {curve.map((value, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex-1 rounded-sm transition-colors",
                        index === curve.length - 1
                          ? "bg-foreground/50"
                          : "bg-foreground/20",
                      )}
                      style={{ height: `${value}%` }}
                    />
                  ))}
                </div>
                <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  <span>2019</span>
                  <span>2026</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {backtestStats.map((stat) => (
                  <Stat key={stat.label} {...stat} />
                ))}
              </div>
            </div>
          </TabsContent>
        </CardContent>
      </Card>
    </Tabs>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border bg-muted/30 p-3">
      <span className="font-mono text-base font-semibold tracking-tight">
        {value}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
