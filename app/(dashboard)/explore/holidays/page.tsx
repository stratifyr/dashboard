import { notFound } from "next/navigation";

import { getUser } from "@/lib/api/me";
import { getMarketHolidays } from "@/lib/api/market-holidays";

import { MarketHolidaysTable } from "@/components/dashboard/market-holidays-table";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Market Holidays",
  description: "Upcoming market holidays",
};

export default async function Page() {
  const user = await getUser();
  if (!user) {
    notFound();
  }

  const marketHolidays = await getMarketHolidays();

  if (!marketHolidays) {
    notFound();
  }

  const canManage = user.role === "ADMIN";
  const currentYear = new Date().getFullYear();
  const thisYearHolidays = marketHolidays.filter(
    (h) => new Date(h.date).getFullYear() === currentYear,
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 px-4 py-4 lg:h-[calc(100dvh-55px)]">
      <MarketHolidaysTable
        data={thisYearHolidays}
        title={`${currentYear} Holidays`}
        dimPast
        canManage={canManage}
      />
      <MarketHolidaysTable
        data={marketHolidays}
        title="Past Holidays"
        dimPast
        canManage={canManage}
      />
    </div>
  );
}
