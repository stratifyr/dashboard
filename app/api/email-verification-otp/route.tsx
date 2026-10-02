import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    const res = await fetch(
      `${process.env.API_HOST}/api/account-service/otp/email-verification`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      },
    );

    if (!res.ok) {
      const data = await res.json();
      return NextResponse.json(
        {
          message:
            data.error?.message ||
            "Something went wrong! Please try again later.",
        },
        { status: res.status },
      );
    }

    return NextResponse.json({ message: "OTP sent successfully" });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { message: "something went wrong" },
      { status: 500 },
    );
  }
}
