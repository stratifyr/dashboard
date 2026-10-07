import { LoginForm } from "@/components/auth/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log In",
  description: "Log in to your Stratifyr account",
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-sm mx-auto p-8">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-center pb-1 mb-5">
          Login to your account
        </h2>
        <LoginForm />
      </div>
    </div>
  );
}
