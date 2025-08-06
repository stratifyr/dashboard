import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="w-full max-w-sm mx-auto p-8">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-center pb-1 mb-0">
          Welcome Back
        </h2>
        <p className="text-muted-foreground text-balance text-center">
          Login with password or email OTP
        </p>
        <LoginForm />
      </div>
    </div>
  );
}
