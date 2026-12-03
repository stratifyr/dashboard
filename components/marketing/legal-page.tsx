import type { ReactNode } from "react";
import { Info } from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

type LegalSection = {
  id: string;
  title: string;
};

type LegalPageProps = {
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
  children: ReactNode;
};

export function LegalPage({
  title,
  description,
  updated,
  sections,
  children,
}: LegalPageProps) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12 md:py-16">
      <div className="max-w-3xl">
        <Badge
          variant="outline"
          className="font-mono text-[10px] uppercase tracking-[0.18em]"
        >
          Legal
        </Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-muted-foreground">{description}</p>
        <p className="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
          Last updated {updated}
        </p>
      </div>

      <Alert className="mt-8 max-w-3xl">
        <Info />
        <AlertTitle>Working draft</AlertTitle>
        <AlertDescription>
          This document is a realistic starting point, not legal advice. Have
          qualified counsel review it before you rely on it or publish it.
        </AlertDescription>
      </Alert>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="h-fit lg:sticky lg:top-20">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            On this page
          </p>
          <nav className="mt-3 flex flex-col gap-2 border-l pl-4">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        <div className="flex max-w-3xl flex-col gap-10">{children}</div>
      </div>
    </main>
  );
}

type LegalSectionProps = {
  id: string;
  title: string;
  children: ReactNode;
};

export function LegalSection({ id, title, children }: LegalSectionProps) {
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-3">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="flex flex-col gap-3 text-sm leading-6 text-muted-foreground [&_a]:font-medium [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
