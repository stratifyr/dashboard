"use client";

import { useActionState, useState } from "react";
import { Gamepad2 } from "lucide-react";

import { login } from "@/lib/actions/auth";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const [formState, formAction, isPending] = useActionState(login, undefined);
  const [isPlayUser, setIsPlayUser] = useState(false);

  return (
    <form action={formAction} className="space-y-6 max-w-sm mx-auto">
      <div className="grid gap-2">
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" />
        {formState?.errors?.username && (
          <p className="text-sm text-red-500">{formState.errors.username[0]}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" />
        {formState?.errors?.password && (
          <p className="text-sm text-red-500">{formState.errors.password[0]}</p>
        )}
      </div>

      <Input name="playUser" type="hidden" value={String(isPlayUser)} />

      {formState?.message && (
        <p className="text-sm text-red-500">{formState.message}</p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        Login
      </Button>
      <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
        <span className="bg-background text-muted-foreground relative z-10 px-2">
          Or try the app
        </span>
      </div>
      <Button
        variant="outline"
        className="w-full relative overflow-hidden border border-gray-300"
        onClick={() => setIsPlayUser(true)}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-white via-neutral-500 to-white opacity-100 animate-silver-shimmer z-0" />
        <div className="absolute inset-0 bg-white/80 transition-colors duration-500 z-10" />
        <div className="relative z-20 flex items-center justify-center gap-2 text-neutral-800 transition-colors">
          <Gamepad2 className="w-5 h-5" />
          <span>Playzone</span>
        </div>
      </Button>
      <span className="text-xs text-muted-foreground">
        Getting started: We&apos;re onboarding users manually for now. Just drop
        us a message at{" "}
        <a href="mailto:info@stratifyr.in" className="underline">
          info@stratifyr.in
        </a>
        , and we&apos;ll help you get set up — including a personalized demo to
        walk you through everything.
      </span>
    </form>
  );
}
