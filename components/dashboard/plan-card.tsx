"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plan } from "@/lib/types/plan";
import { User } from "@/lib/types/user";
import { Payment } from "@/lib/types/payment";
import { RazorypayResponse } from "@/lib/types/razorypay";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export type PlanCardProps = {
  plans: Plan[];
  plan: Plan;
  user: User;
};

export default function PlanCard({ plans, plan, user }: PlanCardProps) {
  const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!;
  const userPlan = plans.find((p) => p.tier === user.plan.tier) || plan;
  const canUpgrade = userPlan.tier < plan.tier;

  const [isLoading, setIsLoading] = useState(false);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const showError = (message: string) => {
    toast.error("Payment Failed", {
      description: message,
      duration: 5000,
    });
  };

  const handlePayment = async (plan: Plan) => {
    setIsLoading(true);

    try {
      const res = await fetch("/api/upgrade-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: plan?.name }),
      });

      setIsLoading(false);

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showError(
          data.message || "Unable to initiate payment. Please try again.",
        );
        return;
      }

      const payment: Payment = await res.json();

      const options = {
        key: razorpayKey,
        amount: Number(payment.amount).toFixed(0),
        currency: "INR",
        name: "Stratifyr",
        description: `Upgrade to ${plan?.name} Plan`,
        order_id: payment.gatewayOrderId,

        handler: async (response: RazorypayResponse) => {
          setIsVerifyingPayment(true);

          const res = await fetch("/api/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              paymentId: payment.id,
              gatewayPaymentId: response.razorpay_payment_id,
              gatewayOrderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
            }),
          });

          if (!res.ok) {
            setIsVerifyingPayment(false);
            showError("Payment verification failed. Please try again.");
            return;
          }

          const verifyPayment: Payment = await res.json();

          if (verifyPayment.status === "COMPLETED") {
            window.location.href = "/explore/plans?paymentStatus=success";
            return;
          }

          setIsVerifyingPayment(false);
          showError(
            "We couldn’t verify your payment. Any amount deducted will be refunded within 24 hours.",
          );
        },

        prefill: {
          name: user.name,
          email: user.email,
        },

        theme: {
          color: "#1f1f1f",
        },

        modal: {
          ondismiss: () => {
            showError("Payment was cancelled by the user.");
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      setIsLoading(false);
      showError("Something went wrong while processing your payment.");
    }
  };

  return (
    <div className="relative">
      {plan.tier === 2 && (
        <div className="absolute top-3 right-3 z-10">
          <div className="flex items-center justify-center bg-yellow-400 text-black rounded-full px-2 py-1 text-xs font-semibold shadow-sm">
            Most Popular
          </div>
        </div>
      )}

      <Card className="lg:min-w-[400px] h-full flex flex-col justify-between rounded-2xl shadow-md hover:shadow-lg transition">
        <CardHeader>
          <CardTitle className="flex text-2xl items-center justify-between">
            <span>{plan.name}</span>
          </CardTitle>
          <CardDescription className="min-h-[60px] flex flex-col justify-between">
            {plan.description}
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground">
                ₹{plan.price}
              </span>
              {plan.mrp > plan.price && (
                <span className="text-sm line-through text-muted-foreground">
                  ₹{plan.mrp}
                </span>
              )}
              <span className="text-sm text-muted-foreground">/ one-time</span>
              {plan.price === 0 && <Badge variant="outline">Free</Badge>}
            </div>
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ul className="space-y-2 text-sm">
            {plan.features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-profit mt-1" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {user.plan.tier === plan.tier ? (
            <Button
              variant="outline"
              className="mt-6 relative overflow-hidden border border-gray-300"
            >
              <div className="absolute inset-0 z-0 animate-silver-shimmer bg-gradient-to-r from-white via-neutral-300 to-white dark:from-neutral-800 dark:via-neutral-600 dark:to-neutral-800 opacity-100 bg-[length:200%_100%] bg-[position:-100%_0]" />
              <div className="absolute inset-0 bg-white/80 dark:bg-black/40 transition-colors duration-500 z-10" />
              <div className="relative z-20 flex items-center justify-center gap-2 text-neutral-800 dark:text-neutral-100 transition-colors">
                <span>Current Plan</span>
              </div>
            </Button>
          ) : (
            <Button
              className="mt-6"
              variant="default"
              disabled={!canUpgrade || isLoading}
              onClick={() => handlePayment(plan)}
            >
              {canUpgrade
                ? `Upgrade for ₹${plan.price - userPlan.price}`
                : `Unlocked`}
            </Button>
          )}
        </CardContent>
      </Card>

      {isVerifyingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm">
          <div className="text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-black mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-800">
              Verifying your payment...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
