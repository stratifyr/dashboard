"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const TreemapPreview = dynamic(
  () => import("./previews/treemap-preview").then((mod) => mod.TreemapPreview),
  {
    ssr: false,
    loading: () => <PreviewSkeleton height="h-[440px]" />,
  },
);

const HoldingsPreview = dynamic(
  () =>
    import("./previews/holdings-preview").then((mod) => mod.HoldingsPreview),
  {
    ssr: false,
    loading: () => <PreviewSkeleton height="h-[500px]" />,
  },
);

const BacktestPreview = dynamic(
  () =>
    import("./previews/backtest-preview").then((mod) => mod.BacktestPreview),
  {
    ssr: false,
    loading: () => <PreviewSkeleton height="h-[330px]" />,
  },
);

const previewTabs = ["treemap", "holdings", "backtest"] as const;

type PreviewTab = (typeof previewTabs)[number];

export function HeroPreview() {
  const [tab, setTab] = useState<PreviewTab>("treemap");

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (previewTabs.includes(hash as PreviewTab)) {
      setTab(hash as PreviewTab);
    }
  }, []);

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(value as PreviewTab)}
      className="mx-auto mt-14 w-full max-w-5xl gap-0"
    >
      <Card className="gap-0 overflow-hidden py-0 text-left shadow-sm">
        <CardHeader className="p-0">
          <div className="flex items-center justify-between gap-4 border-b px-5 py-3">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              <span className="flex items-center gap-1.5" aria-hidden>
                <span className="size-2 rounded-full bg-muted-foreground/30" />
                <span className="size-2 rounded-full bg-muted-foreground/30" />
                <span className="size-2 rounded-full bg-muted-foreground/30" />
              </span>
              app.stratifyr / portfolios
            </div>
            <Badge
              variant="secondary"
              className="font-mono text-[10px] uppercase tracking-[0.14em]"
            >
              Demo data
            </Badge>
          </div>

          <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle className="text-sm">Product preview</CardTitle>
              <CardDescription>
                Live screens with a sample portfolio
              </CardDescription>
            </div>
            <TabsList aria-label="Product preview pages" className="h-8">
              <TabsTrigger value="treemap" className="px-3 text-xs">
                Treemap
              </TabsTrigger>
              <TabsTrigger value="holdings" className="px-3 text-xs">
                Holdings
              </TabsTrigger>
              <TabsTrigger value="backtest" className="px-3 text-xs">
                Backtest
              </TabsTrigger>
            </TabsList>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="select-none [&_a]:pointer-events-none [&_button]:pointer-events-none [&_input]:pointer-events-none">
            <TabsContent value="treemap">
              <TreemapPreview />
            </TabsContent>
            <TabsContent value="holdings">
              <HoldingsPreview />
            </TabsContent>
            <TabsContent value="backtest">
              <BacktestPreview />
            </TabsContent>
          </div>
        </CardContent>
      </Card>
    </Tabs>
  );
}

function PreviewSkeleton({ height }: { height: string }) {
  return (
    <div className="flex flex-col gap-2 p-3 sm:p-4">
      <Skeleton className="h-20 w-full" />
      <Skeleton className={cn("w-full", height)} />
    </div>
  );
}
