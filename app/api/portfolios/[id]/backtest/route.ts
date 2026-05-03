import { NextRequest, NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { getPortfolioByID } from "@/lib/api/portfolio";
import { formatDate, parseYYYYMMDD } from "@/lib/utils";
import { postBackTestPDF } from "@/lib/api/backtest";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);

    const start = searchParams.get("start");
    const end = searchParams.get("end");

    const portfolio = await getPortfolioByID(Number(id));

    if (!portfolio) {
      return NextResponse.json({ message: "not found" }, { status: 404 });
    }

    const today = startOfDay(new Date());
    const threeYearsAgo = startOfDay(new Date());
    threeYearsAgo.setFullYear(today.getFullYear() - 3);

    const startDate = start && parseYYYYMMDD(start);
    const endDate = end && parseYYYYMMDD(end);

    const isInvalid =
      !startDate ||
      !endDate ||
      isNaN(startDate.getTime()) ||
      isNaN(endDate.getTime()) ||
      startDate < threeYearsAgo ||
      endDate > today ||
      startDate > endDate;

    if (isInvalid) {
      return NextResponse.json({ message: "invalid params" }, { status: 400 });
    }

    const payload = {
      universeId: portfolio.universeId,
      strategyId: portfolio.strategyId,
      rebalanceInterval: portfolio.rebalanceInterval,
      noOfHoldings: portfolio.noOfHoldings,
      buffer: portfolio.rebalanceInterval > 5 ? 0 : portfolio.noOfHoldings,
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
    };

    const pdf = await postBackTestPDF(payload);

    if (!pdf) {
      return NextResponse.json(
        { message: "something went wrong!" },
        { status: 500 },
      );
    }

    const safeName = portfolio.name?.replace(/[^a-z0-9]/gi, "_").toLowerCase();

    return new Response(pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename=backtest-${safeName}.pdf`,
      },
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ message: "Bad Request" }, { status: 400 });
  }
}
