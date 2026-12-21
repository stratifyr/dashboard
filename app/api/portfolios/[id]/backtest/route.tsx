import { startOfDay } from "date-fns";
import { NextRequest, NextResponse } from "next/server";

import { postBackTest, postBackTestPDF } from "@/lib/api/backtest";
import { getPortfolioByID } from "@/lib/api/portfolio";
import type { BackTestCreate } from "@/lib/types/backtest";
import type { Portfolio } from "@/lib/types/portfolio";
import { formatDate, parseYYYYMMDD } from "@/lib/utils";

function parseDateRange(start?: string | null, end?: string | null) {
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
    return null;
  }

  return { startDate, endDate };
}

function buildPayload(
  portfolio: Portfolio,
  startDate: Date,
  endDate: Date,
): BackTestCreate {
  return {
    portfolioId: portfolio.id,
    buffer:
      (portfolio.strategy?.rebalanceInterval ?? 0) > 5
        ? 0
        : (portfolio.strategy?.noOfHoldings ?? 0),
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);

    const portfolio = await getPortfolioByID(Number(id));

    if (!portfolio) {
      return NextResponse.json({ message: "not found" }, { status: 404 });
    }

    const range = parseDateRange(
      searchParams.get("start"),
      searchParams.get("end"),
    );

    if (!range) {
      return NextResponse.json({ message: "invalid params" }, { status: 400 });
    }

    const pdf = await postBackTestPDF(
      buildPayload(portfolio, range.startDate, range.endDate),
    );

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

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => null);

    const range = parseDateRange(body?.startDate, body?.endDate);

    if (!range) {
      return NextResponse.json({ message: "invalid params" }, { status: 400 });
    }

    const portfolio = await getPortfolioByID(Number(id));

    if (!portfolio) {
      return NextResponse.json({ message: "not found" }, { status: 404 });
    }

    const backTest = await postBackTest(
      buildPayload(portfolio, range.startDate, range.endDate),
    );

    if (!backTest) {
      return NextResponse.json(
        { message: "something went wrong!" },
        { status: 500 },
      );
    }

    return NextResponse.json(backTest);
  } catch (error) {
    console.log(error);
    return NextResponse.json({ message: "Bad Request" }, { status: 400 });
  }
}
