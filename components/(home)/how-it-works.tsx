import { SectionHeading } from "@/components/(home)/section-heading";

const steps = [
  {
    step: "01",
    title: "Define your universe",
    description:
      "Start with a focused selection of stocks, ETFs, indices, or build a custom investment universe.",
  },
  {
    step: "02",
    title: "Set your rules",
    description:
      "Define ranking criteria, indicators, portfolio weights, holding limits, and rebalancing frequency.",
  },
  {
    step: "03",
    title: "Test your strategy",
    description:
      "Backtest against historical data. Examine returns, risk, drawdowns, and consistency before committing capital.",
  },
  {
    step: "04",
    title: "Track and rebalance",
    description:
      "Track holdings, changing rankings, and allocation drift. Rebalance in line with your defined strategy.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 border-b bg-tech-grid bg-tech-grid-shimmer bg-tech-grid-subtle"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <SectionHeading
          index="02"
          label="How it works"
          title="From investment idea to structured portfolio"
          description="Build your universe and strategy, validate it, and let clearly defined rules guide your portfolio."
        />

        <div className="mt-10 grid gap-8 border-t pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item) => (
            <div key={item.step} className="group flex flex-col gap-3">
              <span className="font-mono text-xs text-muted-foreground transition-colors duration-300 group-hover:text-foreground">
                {item.step}
              </span>
              <h3 className="text-sm font-semibold">{item.title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
