import type { Metadata } from "next";
import Link from "next/link";

import { SiteHeader } from "@/components/(home)/site-header";

export const metadata: Metadata = {
  title: "Stratifyr",
};

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader showLogin={false} />

      <main className="flex flex-1 items-center bg-tech-grid">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
          <div className="hidden lg:block">
            <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight text-balance xl:text-5xl">
              Build with logic,
              <br />
              <span className="text-muted-foreground">not luck.</span>
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">
              Create rule-based portfolios, backtest your strategies, and let
              data-driven rules guide every buy, sell, and rebalance. Stay
              disciplined through every market cycle.
            </p>
          </div>

          <div className="mx-auto w-full max-w-xs lg:justify-self-end">
            {children}
          </div>
        </div>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Stratifyr. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href="mailto:info@stratifyr.in"
              className="transition-colors hover:text-foreground"
            >
              Contact
            </a>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
