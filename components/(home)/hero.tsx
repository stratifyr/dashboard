"use client";

import { useActionState, useEffect, useState } from "react";

import { Check } from "lucide-react";
import { toast } from "sonner";

import { login } from "@/lib/actions/auth";
import { googleAuthUrl } from "@/lib/google-auth";

import { GoogleIcon } from "@/components/(auth)/google-icon";
import PlayzoneButton from "@/components/(auth)/playzone-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const strategyRules = [
  { label: "Universe", value: "NIFTY 100" },
  { label: "Strategy", value: "6M Returns" },
  { label: "Ranking", value: "Top 20" },
  { label: "Rebalance", value: "Weekly" },
];

const strategyStats = [
  { label: "Tracked", value: "100" },
  { label: "Selected", value: "20" },
  { label: "Emotions", value: "0" },
];

export function HeroSection() {
  const [formState, formAction, isPending] = useActionState(login, undefined);
  const [isPlayUser, setIsPlayUser] = useState(false);

  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);
    }
  }, [formState]);

  return (
    <section className="border-b py-15 bg-tech-grid bg-tech-grid-shimmer">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-28">
        <div>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Build with logic,
            <br />
            <span className="text-muted-foreground">not luck.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            Create rule-based portfolios, backtest your strategies, and let
            data-driven rules guide every buy, sell, and rebalance. Stay
            disciplined through every market cycle.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              type="button"
              disabled={isPending}
              className="hover-sheen group transition-transform active:scale-[0.98]"
              onClick={() => {
                window.location.href = googleAuthUrl;
              }}
            >
              <GoogleIcon className="transition-transform duration-300 group-hover:scale-110" />
              Get Started
            </Button>
            <form action={formAction} className="sm:w-auto">
              <input type="hidden" name="playUser" value="true" />
              <PlayzoneButton
                isLoading={isPending}
                isPlayUser={isPlayUser}
                onClick={() => setIsPlayUser(true)}
                className="h-10"
              />
            </form>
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
            </div>
            <CardTitle className="mt-4 font-mono text-sm">
              Largecap · Momentum Portfolio
            </CardTitle>
          </CardHeader>

          <CardContent className="flex flex-col gap-4 p-5">
            <dl className="flex flex-col gap-2 font-mono text-xs">
              {strategyRules.map((rule) => (
                <div
                  key={rule.label}
                  className="-mx-2 flex items-baseline justify-between gap-4 rounded-sm border-b border-dashed px-2 pb-2 transition-colors last:border-b-0 last:pb-0 hover:bg-muted/50"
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
                  className="flex flex-col gap-1 rounded-md border bg-muted/30 px-3 py-2 transition-[background-color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-muted/60 motion-reduce:hover:translate-y-0"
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

            <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
              <Check className="size-3.5 text-foreground" />
              <span>Backtested</span>
              <Check className="size-3.5 text-foreground" />
              <span>Data Driven</span>
              <Check className="size-3.5 text-foreground" />
              <span>Allocation Defined</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
