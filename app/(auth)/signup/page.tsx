import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { SignupForm } from "@/components/auth/signup-form";

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="bg-muted relative hidden lg:block">
        <Image
          src="/stratifyr.png"
          alt="Image"
          fill
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start font-semibold lg:hidden">
          Stratifyr
        </div>
        <div className="hidden lg:block">
          <Link href={"/login"} className="flex flex-row justify-end">
            <Button variant="ghost">Log In</Button>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <SignupForm />
          </div>
        </div>
        <div className="flex flex-row gap-2 text-xs text-muted-foreground justify-end">
          <span>Contact us: </span>
          <span>
            <a href="mailto:info@stratifyr.in" className="underline">
              info@stratifyr.in
            </a>
          </span>
        </div>
      </div>
    </div>
  );
}
