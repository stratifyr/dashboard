import { notFound } from "next/navigation";

import { getUser } from "@/lib/api/me";
import { getPlans } from "@/lib/api/plan";
import PlanCard from "@/components/dashboard/plan-card";
import UpgradeSuccessAlert from "@/components/dashboard/upgrade-success-alert";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const query = await searchParams;
  const paymentStatus =
    typeof query?.paymentStatus === "string" ? query.paymentStatus : undefined;
  const plans = await getPlans();
  const user = await getUser();

  if (!plans || !user) {
    notFound();
  }

  const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!;

  return (
    <div className="flex w-full h-full flex-col items-center justify-center">
      <UpgradeSuccessAlert paymentStatus={paymentStatus} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 items-stretch py-0 my-0">
        {plans.map((plan) => (
          <PlanCard
            key={plan.name}
            plans={plans}
            plan={plan}
            user={user}
            razorpayKey={razorpayKey}
          />
        ))}
      </div>
      <span className="py-2 px-15 justify-center text-center text-muted-foreground">
        One Price — Lifetime Access. No Recurring Fees, No Hidden Costs!
      </span>
    </div>
  );
}
