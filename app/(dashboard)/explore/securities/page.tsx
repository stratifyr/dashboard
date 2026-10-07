import { notFound } from "next/navigation";

import { getSecurities } from "@/lib/api/security";
import { getMetrics } from "@/lib/api/metric";
import { getUser } from "@/lib/api/me";
import { SecuritiesTable } from "@/components/dashboard/securities-table";
import { getIndices } from "@/lib/api";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Securities",
  description: "Explore securities across indices",
};

export default async function Page() {
  const user = await getUser();
  const securities = await getSecurities();
  const metrics = await getMetrics();

  if (!user || !securities || !metrics) {
    notFound();
  }

  const indices = await getIndices();

  const nifty500 = indices?.find((i) => i.name === "NIFTY 500");

  const filteredSecurities = nifty500
    ? securities.filter((security) =>
        nifty500.constituents.some(
          (constituent) => constituent.securityId === security.id,
        ),
      )
    : securities;

  return <SecuritiesTable data={filteredSecurities} metrics={metrics} />;
}
