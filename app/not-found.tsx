import Link from "next/link";
import { Home } from "lucide-react";

import { Button } from "@/components/ui/button";
import BackButton from "@/components/back-button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="mb-6 font-mono text-8xl font-bold tracking-tighter text-foreground">
          404
        </div>

        <p className="mb-8 text-sm leading-6 text-muted-foreground">
          The page you’re looking for doesn’t exist.
        </p>

        <div className="flex items-center gap-3">
          <Button asChild>
            <Link href="/">
              <Home />
              Home
            </Link>
          </Button>
          <BackButton />
        </div>
      </div>
    </div>
  );
}
