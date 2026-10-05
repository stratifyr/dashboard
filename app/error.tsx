"use client";

import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="mb-6 font-mono text-8xl font-bold tracking-tighter text-foreground">
          500
        </div>

        <p className="mb-8 text-sm leading-6 text-muted-foreground">
          Something went wrong!
        </p>

        <div className="flex items-center gap-3">
          <Button asChild>
            <Link href="/">
              <Home />
              Home
            </Link>
          </Button>
          <Button variant="outline" onClick={() => reset()}>
            <RotateCcw />
            Try again
          </Button>
        </div>
        {error.digest && (
          <p className="mt-6 font-mono text-xs text-muted-foreground/60">
            Error ID: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
