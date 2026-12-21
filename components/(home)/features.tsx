import {
  BrainIcon,
  ChartPie,
  FlaskConical,
  GitGraph,
  Globe,
  PackageSearch,
} from "lucide-react";

import { SectionHeading } from "@/components/(home)/section-heading";

const features = [
  {
    icon: BrainIcon,
    title: "Strategy Builder",
    description:
      "Build systematic investment strategies using custom indicators, ranking models, entry criteria, position sizing, and portfolio constraints.",
  },
  {
    icon: FlaskConical,
    title: "Advanced Backtesting",
    description:
      "Evaluate strategies against historical market data. Measure returns, drawdowns, volatility, and performance across different market conditions.",
  },
  {
    icon: Globe,
    title: "Market Universe",
    description:
      "Discover and screen securities across Indian and US markets. Explore stocks, ETFs, indices, and sectors.",
  },
  {
    icon: GitGraph,
    title: "Market Intelligence",
    description:
      "Work with historical prices, technical indicators, market benchmarks, and essential financial data.",
  },
  {
    icon: ChartPie,
    title: "Portfolio Management",
    description:
      "Track holdings, target allocations, portfolio performance. Multiple portfolios - one platform",
  },
  {
    icon: PackageSearch,
    title: "Portfolio Analytics",
    description:
      "See the bigger picture with clear insights into asset allocation, concentration, and portfolio drift.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="scroll-mt-16 border-b bg-tech-grid bg-tech-grid-shimmer bg-tech-grid-reverse bg-tech-grid-subtle"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <SectionHeading
          index="01"
          label="Features"
          title="One platform. Every investment decision."
          description="From defining an investment universe to evaluating strategies and managing portfolios, Stratifyr brings your entire investment process into one place."
        />

        <div className="mt-10 grid gap-8 border-t pt-8 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div key={feature.title} className="group flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Icon className="size-5 shrink-0 text-muted-foreground transition-colors duration-300 group-hover:text-foreground" />
                  <h3 className="text-sm font-semibold">{feature.title}</h3>
                </div>

                <p className="text-sm leading-6 text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
