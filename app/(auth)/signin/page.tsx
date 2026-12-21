import type { Metadata } from "next";

import { LoginForm } from "@/components/(auth)/login-form";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Stratifyr account",
};

export default function SignInPage() {
  return (
    <div className="w-full">
      <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Sign in to your Stratifyr account.
      </p>
      <div className="mt-8">
        <LoginForm />
      </div>
    </div>
  );
}
