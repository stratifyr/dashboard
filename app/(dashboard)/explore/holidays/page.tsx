import { notFound } from "next/navigation";

import { getUser } from "@/lib/api/me";
import { getMarketHolidays } from "@/lib/api/market-holidays";

import { MarketHolidaysTable } from "@/components/(dashboard)/explore/holidays/market-holidays-table";
import { MarketHoliday } from "@/lib/types/market-holidays";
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

  const [nseHolidays, nasdaqHolidays] = await Promise.all([
    getMarketHolidays("NSE"),
    getMarketHolidays("NASDAQ"),
  ]);

  if (!nseHolidays || !nasdaqHolidays) {
    notFound();
  }

  const canManage = user.role === "ADMIN";
  const currentYear = new Date().getFullYear();
  const isCurrentYear = (holiday: MarketHoliday) =>
    new Date(holiday.date).getFullYear() === currentYear;

  const thisYearNseHolidays = nseHolidays.filter(isCurrentYear);
  const thisYearNasdaqHolidays = nasdaqHolidays.filter(isCurrentYear);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 px-4 pb-4 lg:h-[calc(100dvh-40px)]">
      <MarketHolidaysTable
        data={thisYearNseHolidays}
        title={`NSE Holidays ${currentYear}`}
        exchange="NSE"
        dimPast
        canManage={canManage}
      />
      <MarketHolidaysTable
        data={thisYearNasdaqHolidays}
        title={`NASDAQ Holidays ${currentYear}`}
        exchange="NASDAQ"
        dimPast
        canManage={canManage}
      />
    </div>
  );
}
