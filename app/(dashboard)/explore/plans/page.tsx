import { notFound } from "next/navigation";
import {Check} from "lucide-react"

import { getUser } from "@/lib/api/me";
import {getPlans} from "@/lib/api/plan";
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {User} from "@/lib/types/user";
import {Plan} from "@/lib/types/plan";

export default async function Page() {
  const plans = await getPlans();
  const user = await getUser();

  if (!plans || !user) {
    notFound();
  }

  return (
    <div className="flex w-full h-full flex-col items-center justify-center">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 items-stretch py-0 my-0">
        {plans.map((plan) => (
          <PlanCard key={plan.name} plans={plans} plan={plan} user={user} />
        ))}
      </div>
      <span className="py-4 px-15 justify-center text-center text-muted-foreground">One Price — Lifetime Access. No Recurring Fees, No Hidden Costs!</span>
    </div>
  );
}

function PlanCard({ plans, plan, user }: { plans: Plan[], plan: Plan, user: User }) {
  const userPlan = plans.find((p)=>p.tier==user.plan.tier) || plan
  const canUpgrade = userPlan.tier < plan.tier

  return (
    <div className="relative">
      {plan.tier === 2 && (
        <div className="absolute top-3 right-3 z-10">
          <div className="flex items-center justify-center bg-yellow-400 text-black rounded-full px-2 py-1 text-xs font-semibold shadow-sm">
            <span className="mr-1"></span> Most Popular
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
            <span className="text-2xl font-bold text-foreground">₹{plan.price}</span>
            {plan.mrp > plan.price && (
              <span className="text-sm line-through text-muted-foreground">₹{plan.mrp}</span>
            )}
            <span className="text-sm text-muted-foreground">/ one-time</span>
            {plan.price == 0 && <Badge variant="outline">Free</Badge>}
          </div>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div>
          <ul className="space-y-2 text-sm">
            {plan.features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-600 mt-1" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {user.plan.tier == plan.tier ? (
            <Button
              variant="outline"
              className="mt-6 relative overflow-hidden border border-gray-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white via-neutral-500 to-white opacity-100 animate-silver-shimmer z-0" />
              <div className="absolute inset-0 bg-white/80 transition-colors duration-500 z-10" />
              <div className="relative z-20 flex items-center justify-center gap-2 text-neutral-800 transition-colors">
                <span>Current Plan</span>
              </div>
            </Button>
        ): (
          <Button className="mt-6" variant="default" disabled={!canUpgrade}>
            {canUpgrade ? `Upgrade for ₹${plan.price - userPlan.price}` : `Unlocked`}
          </Button>
        )}
      </CardContent>
    </Card>
    </div>
  )
}