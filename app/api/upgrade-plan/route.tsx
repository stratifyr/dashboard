import { NextResponse } from "next/server";
import { postPayment } from "@/lib/api/payment";

export async function POST(req: Request) {
  try {
    const { plan } = await req.json();
    const res = await postPayment({ plan: plan });
    return NextResponse.json(res);
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "something went wrong" },
      { status: 500 },
    );
  }
}
