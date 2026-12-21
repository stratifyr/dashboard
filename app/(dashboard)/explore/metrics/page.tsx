import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getIndices } from "@/lib/api";
import { getMetrics } from "@/lib/api/metric";
import { getHistoricalData, getSecurities } from "@/lib/api/security";

import { MetricsExplorer } from "@/components/(dashboard)/explore/metrics/metrics-explorer";

export const metadata: Metadata = {
  title: "Metrics",
  description: "Explore the metrics used to build strategies",
};

type PageProps = {
  searchParams: Promise<{ symbol?: string }>;
};

export default async function Page({ searchParams }: PageProps) {
  const { symbol } = await searchParams;

  const [metrics, securities, indices] = await Promise.all([
    getMetrics(),
    getSecurities(),
    getIndices(),
  ]);

  if (!metrics || !securities) {
    notFound();
  }

  const nifty500 = indices?.find((index) => index.name === "NIFTY 500");
  const nifty500Securities = (
    nifty500
      ? securities.filter((security) =>
          nifty500.constituents.some(
            (constituent) => constituent.securityId === security.id,
          ),
        )
      : securities
  ).sort((a, b) => a.symbol.localeCompare(b.symbol));

  const requestedSymbol = symbol?.trim().toUpperCase();

  if (!requestedSymbol) {
    notFound();
  }

  const selectedSecurity = nifty500Securities.find(
    (s) => s.symbol.toUpperCase() === requestedSymbol,
  );

  if (!selectedSecurity) {
    notFound();
  }

  const historicalData = await getHistoricalData(selectedSecurity.id);

  return (
    <MetricsExplorer
      securities={nifty500Securities}
      securitySymbol={selectedSecurity.symbol}
      metrics={metrics}
      historicalData={historicalData ?? []}
    />
  );
}
