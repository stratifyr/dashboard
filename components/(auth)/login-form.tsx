"use client";

import { useActionState, useEffect, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { login } from "@/lib/actions/auth";
import { googleAuthUrl } from "@/lib/google-auth";
import { LoginSchema } from "@/lib/types/login";

import { GoogleIcon } from "@/components/(auth)/google-icon";
import PlayzoneButton from "@/components/(auth)/playzone-button";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const [formState, formAction, isPending] = useActionState(login, undefined);
  const [showPassword, setShowPassword] = useState(false);
  const [isPlayUser, setIsPlayUser] = useState(false);

  const form = useForm({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      username: "",
      password: "",
      playUser: false,
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);
    }
  }, [formState]);

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-6">
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="user@example.com"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <div className="relative">
                <FormControl>
                  <Input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="pr-10"
                    {...field}
                  />
                </FormControl>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending && !isPlayUser ? (
            <div className="flex items-center justify-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Signing in...
            </div>
          ) : (
            "Sign in"
          )}
        </Button>
        <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
          <span className="bg-background text-muted-foreground relative z-10 px-2">
            Or
          </span>
        </div>
        <div className="flex flex-col gap-4">
          <Button
            variant="outline"
            type="button"
            className="w-full"
            disabled={isPending}
            onClick={() => {
              window.location.href = googleAuthUrl;
            }}
          >
            <GoogleIcon />
            Continue with Google
          </Button>
          <input type="hidden" name="playUser" value={String(isPlayUser)} />

          <PlayzoneButton
            isLoading={isPending}
            isPlayUser={isPlayUser}
            onClick={() => {
              setIsPlayUser(true);
            }}
          />
        </div>

        <div className="flex flex-row gap-2 text-sm justify-center">
          <span className="text-muted-foreground">New to Stratifyr?</span>
          <a href={googleAuthUrl} className="hover:underline">
            Create an account
          </a>
        </div>
      </form>
    </Form>
  );
}
