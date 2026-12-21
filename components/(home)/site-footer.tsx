import { ArrowUp } from "lucide-react";
import Link from "next/link";

import { googleAuthUrl } from "@/lib/google-auth";

import { BrandLogo } from "@/components/(home)/brand";
import { Separator } from "@/components/ui/separator";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#principles", label: "Principles" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "mailto:info@stratifyr.in", label: "Contact" },
      { href: "/signin", label: "Sign in" },
      { href: googleAuthUrl, label: "Get started" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms of service" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer>
      <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:gap-16">
          <div className="flex flex-col gap-5">
            <Link
              href="/"
              aria-label="Stratifyr home"
              className="w-fit transition-opacity hover:opacity-75"
            >
              <BrandLogo />
            </Link>
            <p className="max-w-xs text-sm leading-6 text-muted-foreground">
              Build wealth with structure. Manage portfolios with discipline.
            </p>
            <a
              href="mailto:info@stratifyr.in"
              className="w-fit font-mono text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground/40"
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
                <nav
                  aria-label={column.title}
                  className="flex flex-col gap-2 text-sm"
                >
                  {column.links.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      className="w-fit text-muted-foreground transition-colors hover:text-foreground"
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

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} Stratifyr. All rights reserved.</p>
            <a
              href="#"
              className="group inline-flex w-fit items-center gap-1.5 transition-colors hover:text-foreground"
            >
              Back to top
              <ArrowUp className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </a>
          </div>
          <p className="max-w-3xl text-xs leading-5 text-muted-foreground">
            Stratifyr is a rule-based portfolio management and analytics
            platform designed to help investors build, monitor, and manage
            portfolios with discipline. It does not act as an investment
            adviser, broker, or execute trades. All investment decisions remain
            with the user, and market investments are subject to risk. Returns
            are not guaranteed.
          </p>
        </div>
      </div>
    </footer>
  );
}
