import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { FeaturesSection } from "@/components/(home)/features";
import { HeroSection } from "@/components/(home)/hero";
import { HowItWorksSection } from "@/components/(home)/how-it-works";
import { PrinciplesSection } from "@/components/(home)/principles";

export const metadata: Metadata = {
  title: "Stratifyr",
  description:
    "Create rule-based portfolios, backtest your strategies, and let data-driven rules guide every buy, sell, and rebalance. Stay disciplined through every market cycle.",
};

export default async function HomePage() {
  const token = (await cookies()).get("token")?.value;

  if (token) {
    redirect("/portfolios/treemap");
  }

  return (
    <main>
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <PrinciplesSection />
    </main>
  );
}
