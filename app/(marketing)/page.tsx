import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  ChartNoAxesCombined,
  ChartPie,
  Check,
  Database,
  FlaskConical,
  Layers,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Rule-based portfolio construction",
  description:
    "Stratifyr turns an investment thesis into explicit rules you can test, inspect, and rebalance across Indian and US markets.",
};

const features: {
  icon: LucideIcon;
  code: string;
  title: string;
  description: string;
}[] = [
  {
    icon: Workflow,
    code: "SYS.01",
    title: "Rule builder",
    description:
      "Write entry, exit, weighting, and rebalance logic once, then reuse it across portfolios.",
  },
  {
    icon: FlaskConical,
    code: "SYS.02",
    title: "Backtesting",
    description:
      "Replay a rule set against market history and inspect turnover, drawdowns, and performance.",
  },
  {
    icon: ChartPie,
    code: "SYS.03",
    title: "Allocation",
    description:
      "See target versus actual weights for every holding, sector, and portfolio in one view.",
  },
  {
    icon: Layers,
    code: "SYS.04",
    title: "Treemaps",
    description:
      "Read concentration and drift at a glance instead of scrolling through rows of numbers.",
  },
  {
    icon: Database,
    code: "SYS.05",
    title: "Universe",
    description:
      "Track the securities, indices, and sectors you care about across Indian and US markets.",
  },
  {
    icon: ChartNoAxesCombined,
    code: "SYS.06",
    title: "Market data",
    description:
      "Keep prices, holidays, and refresh jobs in one place so rules run on current data.",
  },
];

const steps = [
  {
    step: "01",
    title: "Pick the universe",
    description: "Start from an index, a sector, or your own watchlist.",
  },
  {
    step: "02",
    title: "Encode the thesis",
    description: "Turn entry, exit, and sizing ideas into explicit rules.",
  },
  {
    step: "03",
    title: "Test the rules",
    description:
      "Backtest against history and inspect what the strategy actually did.",
  },
  {
    step: "04",
    title: "Track and rebalance",
    description:
      "Compare target and actual weights, then rebalance when the rules say so.",
  },
];

const principles = [
  {
    title: "No black boxes",
    description:
      "Every position traces back to a rule you wrote, not an opaque score.",
  },
  {
    title: "No emotional overrides",
    description:
      "Rebalances follow the plan, not the headlines or the last red candle.",
  },
  {
    title: "No spreadsheet drift",
    description:
      "One source of truth for holdings, allocations, and the rules behind them.",
  },
];

const strategyRules = [
  { label: "Universe", value: "NIFTY 100" },
  { label: "Entry", value: "12M return > 0" },
  { label: "Weighting", value: "Equal" },
  { label: "Rebalance", value: "Monthly" },
  { label: "Exit", value: "Rank > 30" },
];

const strategyStats = [
  { label: "Scanned", value: "100" },
  { label: "Selected", value: "24" },
  { label: "Overrides", value: "0" },
];

export default async function HomePage() {
  const token = (await cookies()).get("token")?.value;

  if (token) {
    redirect("/portfolios/treemap");
  }

  return (
    <main>
      <section className="bg-tech-grid border-b">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-28">
          <div>
            <Badge
              variant="outline"
              className="rounded-full font-mono text-[10px] uppercase tracking-[0.18em]"
            >
              Rule-based portfolio construction
            </Badge>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Build with logic,
              <br />
              <span className="text-muted-foreground">not luck.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Stratifyr turns your investment thesis into explicit rules you
              can test, inspect, and rebalance — across Indian and US markets.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/login">
                  Start building
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#how-it-works">See how it works</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              <span>NSE</span>
              <span aria-hidden className="text-border">
                /
              </span>
              <span>BSE</span>
              <span aria-hidden className="text-border">
                /
              </span>
              <span>NASDAQ 100</span>
              <span aria-hidden className="text-border">
                /
              </span>
              <span>Backtest &amp; rebalance</span>
            </div>
          </div>

          <Card className="gap-0 overflow-hidden py-0 shadow-sm">
            <CardHeader className="border-b p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-1.5" aria-hidden>
                  <span className="size-2 rounded-full bg-muted-foreground/30" />
                  <span className="size-2 rounded-full bg-muted-foreground/30" />
                  <span className="size-2 rounded-full bg-muted-foreground/30" />
                </div>
                <Badge
                  variant="secondary"
                  className="font-mono text-[10px] uppercase tracking-[0.14em]"
                >
                  Sample strategy
                </Badge>
              </div>
              <CardTitle className="mt-4 font-mono text-sm">
                momentum.rule
              </CardTitle>
              <CardDescription>Large cap · monthly rebalance</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 p-5">
              <dl className="flex flex-col gap-2 font-mono text-xs">
                {strategyRules.map((rule) => (
                  <div
                    key={rule.label}
                    className="flex items-baseline justify-between gap-4 border-b border-dashed pb-2 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-muted-foreground">{rule.label}</dt>
                    <dd className="text-right">{rule.value}</dd>
                  </div>
                ))}
              </dl>

              <Separator />

              <div className="grid grid-cols-3 gap-3 font-mono">
                {strategyStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col gap-1 rounded-md border bg-muted/30 px-3 py-2"
                  >
                    <span className="text-lg font-semibold tracking-tight">
                      {stat.value}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                <Check className="size-3.5 text-foreground" />
                <span>Rules validated · no look-ahead bias</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="features" className="scroll-mt-16 border-b">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <SectionLabel index="01" label="Platform" />
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-xl text-2xl font-semibold tracking-tight text-balance md:text-3xl">
              One place for the whole portfolio loop.
            </h2>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              From the first rule to the next rebalance, each step stays
              connected to the thesis behind it.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.code}>
                <CardHeader className="gap-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex size-9 items-center justify-center rounded-md border bg-muted/40">
                      <feature.icon className="size-4" />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      {feature.code}
                    </span>
                  </div>
                  <CardTitle className="text-sm">{feature.title}</CardTitle>
                  <CardDescription className="leading-6">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-16 border-b">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <SectionLabel index="02" label="Workflow" />
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-xl text-2xl font-semibold tracking-tight text-balance md:text-3xl">
              Idea to portfolio in four steps.
            </h2>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              No code required. No hidden assumptions. Just a repeatable path
              from thesis to position.
            </p>
          </div>

          <div className="mt-10 grid gap-8 border-t pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((item) => (
              <div key={item.step} className="flex flex-col gap-3">
                <span className="font-mono text-xs text-muted-foreground">
                  {item.step}
                </span>
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="principles" className="scroll-mt-16 border-b">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
          <SectionLabel index="03" label="Principles" />
          <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-xl text-2xl font-semibold tracking-tight text-balance md:text-3xl">
              Built to be inspected, not trusted blindly.
            </h2>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              Markets reward discipline. The product is designed to keep the
              discipline visible.
            </p>
          </div>

          <div className="mt-10 grid gap-8 border-t pt-8 md:grid-cols-3">
            {principles.map((principle) => (
              <div key={principle.title} className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Check className="size-4 text-foreground" />
                  <h3 className="text-sm font-semibold">{principle.title}</h3>
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <Card className="bg-muted/30">
            <CardHeader className="gap-2">
              <CardTitle className="text-2xl tracking-tight">
                Put your thesis on rails.
              </CardTitle>
              <CardDescription className="max-w-xl leading-6">
                Create an account, connect a broker, and turn your next idea
                into a portfolio you can explain line by line.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" asChild>
                  <Link href="/login">
                    Get started
                    <ArrowRight data-icon="inline-end" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/terms">Read the terms</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}

function SectionLabel({
  index,
  label,
}: {
  index: string;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
      <span>{index}</span>
      <span className="h-px w-8 bg-border" />
      <span>{label}</span>
    </div>
  );
}
