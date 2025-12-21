import { Metadata } from "next";
import Link from "next/link";

import { ModeToggle } from "@/components/dashboard/mode-toggle";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Stratifyr",
};

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/*<Link href="/signup" className="p-0">*/}
      {/*  <div className="hidden lg:flex relative shimmer-border justify-center top-0 left-0 right-0 z-50 text-center text-sm font-semibold py-2 px-4 select-none border-b border-transparent hover:border-muted-foreground backdrop-blur-[2px]">*/}
      {/*    Limited-time offer: Sign up now and unlock the Prime Plan for free!*/}
      {/*  </div>*/}
      {/*</Link>*/}

      <div className="min-h-screen bg-tech-grid grid grid-cols-1 lg:grid-cols-2">
        <div className="hidden lg:flex lg:flex-col px-6 pt-4">
          <Link href="/">
            <Image
              className="hidden dark:flex"
              src="/logodark.png"
              alt="Stratifyr"
              width={100}
              height={25}
            />
            <Image
              className="flex dark:hidden"
              src="/logolight.png"
              alt="Stratifyr"
              width={100}
              height={25}
            />
          </Link>
          <div className="hidden lg:flex justify-center items-center p-8 h-[calc(100%-150px)]">
            <div className="flex flex-col items-center">
              <h1 className="font-mono text-[6rem] font-bold shimmer-brand-text">
                Stratifyr
              </h1>
              <div className="text-2xl max-w-lg text-center">
                Build rule-based portfolios that adapt, rebalance, and deliver —
                no emotion, no guesswork.
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col min-h-screen">
          <header className="flex items-center justify-end px-4 pt-2 text-sm">
            <Link
              href="/login"
              className="hover:underline text-muted-foreground"
            >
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
    </>
  );
}
