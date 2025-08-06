import { Metadata } from "next";
import Link from "next/link";
import { ModeToggle } from "@/components/dashboard/mode-toggle";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Stratifyr",
};

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-tech-grid grid grid-cols-1 lg:grid-cols-2">
      <div className="hidden lg:flex justify-center items-center p-8">
        <div className="flex flex-col items-center">
          <h1 className="font-mono text-[6rem] font-bold shimmer-brand-text">
            Stratifyr
          </h1>
          <div className="text-2xl max-w-lg text-center">
            Build rule-based portfolios that adapt, rebalance, and deliver — no
            emotion, no guesswork.
          </div>
        </div>
      </div>

      <div className="flex flex-col min-h-screen">
        <header className="flex items-center justify-end px-4 pt-2 text-sm">
          <Link href="/login" className="hover:underline text-muted-foreground">
            <Button variant="outline" className="rounded-full w-[100px] h-8">
              Log In
            </Button>
          </Link>
          <Link
            href="/signup"
            className="hover:underline text-muted-foreground mx-4"
          >
            <Button variant="default" className="rounded-full w-[100px] h-8">
              Sign Up
            </Button>
          </Link>
          <ModeToggle />
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          {children}
        </main>

        <footer className="flex justify-end items-center px-6 py-4 text-xs text-muted-foreground">
          <span className="mr-1">Contact us:</span>
          <a href="mailto:info@stratifyr.in" className="underline">
            info@stratifyr.in
          </a>
        </footer>
      </div>
    </div>
  );
}
