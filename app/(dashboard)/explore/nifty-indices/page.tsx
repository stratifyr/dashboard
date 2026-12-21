import { notFound } from "next/navigation";

import { getIndices } from "@/lib/api";
import IndicesTreeMap from "@/components/(dashboard)/explore/nifty-indices/indices-treemap";
import { getPortfolios } from "@/lib/api/portfolio";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nifty Indices",
  description: "Explore NIFTY indices and their constituents",
};

export default async function Page() {
  const portfolios = await getPortfolios();
  const indices = await getIndices();

  if (!indices) {
    notFound();
  }

  return (
    <div className="px-4 w-full h-full">
      <IndicesTreeMap indices={indices} portfolios={portfolios} />
    </div>
  );
}
