import {
  Scale,
  type LucideIcon,
  ShieldUser,
  Landmark,
  Crosshair,
  BadgeCheck,
  HeartX,
} from "lucide-react";

import { SectionHeading } from "@/components/(home)/section-heading";

const principles: {
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Data, not sentiment",
    description:
      "Separate facts from opinions. Use measurable indicators and objective criteria instead of reacting to market noise.",
    icon: HeartX,
  },
  {
    title: "Rules, not predictions",
    description:
      "Build around defined conditions, not forecasts. Let your strategy respond to changing market data rather than trying to anticipate the market.",
    icon: Scale,
  },
  {
    title: "Evidence before capital",
    description:
      "Test your ideas against historical market data. Evaluate performance, risk, and drawdowns before putting capital to work.",
    icon: ShieldUser,
  },
  {
    title: "Decisions you can explain",
    description:
      "Every position should have a reason. Know what drives an entry, why a holding remains, and what triggers an exit.",
    icon: BadgeCheck,
  },
  {
    title: "Respect the market",
    description:
      "Price reflects changing market expectations. Follow market signals instead of becoming emotionally attached to individual stocks or past decisions.",
    icon: Landmark,
  },

  {
    title: "Less, but better",
    description:
      "Focus on meaningful signals, clear metrics, and simple strategies that are easy to understand and maintain.",
    icon: Crosshair,
  },
];

export function PrinciplesSection() {
  return (
    <section
      id="principles"
      className="scroll-mt-16 border-b bg-tech-grid bg-tech-grid-shimmer bg-tech-grid-reverse bg-tech-grid-subtle"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <SectionHeading
          index="03"
          label="Principles"
          title="Built on logic. Driven by discipline."
          description="Markets are uncertain. Your investment process doesn't have to be. Stratifyr is built around objectivity, transparency, and discipline."
        />

        <div className="mt-10 grid gap-8 border-t pt-8 md:grid-cols-3">
          {principles.map((principle) => {
            const Icon = principle.icon;

            return (
              <div key={principle.title} className="group flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <Icon className="size-5 shrink-0 text-muted-foreground transition-colors duration-300 group-hover:text-foreground" />
                  <h3 className="text-sm font-semibold">{principle.title}</h3>
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  {principle.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
