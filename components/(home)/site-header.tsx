"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { googleAuthUrl } from "@/lib/google-auth";
import { cn } from "@/lib/utils";

import { GoogleIcon } from "@/components/(auth)/google-icon";
import { BrandLogo } from "@/components/(home)/brand";
import { MobileNav } from "@/components/(home)/mobile-nav";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";

const navigation = [
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#principles", label: "Principles" },
];

type SiteHeaderProps = {
  showLogin?: boolean;
};

export function SiteHeader({ showLogin = true }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b backdrop-blur transition-[background-color,box-shadow] duration-300",
        scrolled ? "bg-background/90 shadow-sm" : "bg-background/60",
      )}
    >
      <div className="mx-auto grid h-14 max-w-6xl grid-cols-[1fr_auto] items-center gap-4 px-6 md:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          aria-label="Stratifyr home"
          className="justify-self-start transition-opacity hover:opacity-75"
        >
          <BrandLogo priority />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-foreground/30 after:transition-transform after:duration-300 hover:text-foreground hover:after:scale-x-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-1.5">
          <ModeToggle />

          {showLogin && (
            <Button
              variant="ghost"
              type="button"
              className="hover-sheen group transition-transform active:scale-[0.98]"
              onClick={() => {
                window.location.href = googleAuthUrl;
              }}
            >
              <GoogleIcon className="transition-transform duration-300 group-hover:scale-110" />
              Sign in
            </Button>
          )}

          <MobileNav />
        </div>
      </div>
    </header>
  );
}
