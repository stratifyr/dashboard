import { NextResponse } from "next/server";
import { verifyPayment } from "@/lib/api/payment";

type VerifyPayment = {
  paymentId: number;
  gatewayPaymentId: string;
  gatewayOrderId: string;
  signature: string;
};

export async function POST(req: Request) {
  try {
    const payload: VerifyPayment = await req.json();
    const res = await verifyPayment(payload.paymentId, payload);
    return NextResponse.json(res);
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "something went wrong" },
      { status: 500 },
    );
  }
}
