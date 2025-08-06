import { SignupForm } from "@/components/auth/signup-form";

export default function LoginPage() {
  return (
    <div className="w-full max-w-sm mx-auto p-8">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-center pb-1 mb-0">
          Create your account
        </h2>
        <p className="text-muted-foreground text-balance text-center">
          Get started with strategy first portfolios
        </p>
        <SignupForm />
      </div>
    </div>
  );
}
