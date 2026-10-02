import { NextRequest, NextResponse } from "next/server";
import { getPortfolioByID } from "@/lib/api/portfolio";
import {
  buildBacktestPayload,
  parseBacktestParams,
  postBackTest,
  postBackTestPDF,
} from "@/lib/api/backtest";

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

    const range = parseBacktestParams(start ?? undefined, end ?? undefined);

    if (!range) {
      return NextResponse.json({ message: "invalid params" }, { status: 400 });
    }

    const payload = buildBacktestPayload(
      portfolio,
      range.startDate,
      range.endDate,
    );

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

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => null);

    const portfolio = await getPortfolioByID(Number(id));

    if (!portfolio) {
      return NextResponse.json({ message: "not found" }, { status: 404 });
    }

    const range = parseBacktestParams(body?.start, body?.end);

    if (!range) {
      return NextResponse.json({ message: "invalid params" }, { status: 400 });
    }

    const payload = buildBacktestPayload(
      portfolio,
      range.startDate,
      range.endDate,
    );

    const backTest = await postBackTest(payload);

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
