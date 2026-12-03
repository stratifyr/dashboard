import Link from "next/link";

import { BrandLogo } from "@/components/marketing/brand";
import { Separator } from "@/components/ui/separator";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/login", label: "Log in" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms of service" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "mailto:info@stratifyr.in", label: "Contact" },
      { href: "/login", label: "Get started" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-4">
            <Link href="/" aria-label="Stratifyr home">
              <BrandLogo />
            </Link>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground">
              Turn an investment thesis into explicit rules you can test,
              inspect, and rebalance.
            </p>
            <a
              href="mailto:info@stratifyr.in"
              className="w-fit font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              info@stratifyr.in
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div className="flex flex-col gap-3" key={column.title}>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {column.title}
                </p>
                <nav className="flex flex-col gap-2 text-sm">
                  {column.links.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      className="text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
            ))}
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-3 text-xs text-muted-foreground md:flex-row md:items-start md:justify-between">
          <p>
            © {new Date().getFullYear()} Stratifyr. All rights reserved.
          </p>
          <p className="max-w-xl leading-5 md:text-right">
            Stratifyr is analytics software, not an investment adviser or
            broker. It does not execute trades or guarantee returns. Markets
            carry risk.
          </p>
        </div>
      </div>
    </footer>
  );
}
