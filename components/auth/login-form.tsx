"use client";

import { useState, useEffect, useActionState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import Link from "next/link";

import { login } from "@/lib/actions/auth";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import PlayButton from "@/components/auth/playzone-button";
import { LoginSchema } from "@/lib/types/login";

export function LoginForm() {
  const [formState, formAction, isPending] = useActionState(login, undefined);
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [isPlayUser, setIsPlayUser] = useState(false);

  const form = useForm({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      username: "",
      password: "",
      email: "",
      otp: "",
      playUser: false,
    },
    mode: "onChange",
  });

  const email = form.watch("email");
  const emailError = form.getFieldState("email").error;
  const isEmailValid = email && !emailError;

  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);
    }
  }, [formState]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleSendOtp = async () => {
    if (!isEmailValid) {
      toast.error("Please enter a valid email.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/login-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      setIsLoading(false);

      if (!res.ok) {
        toast.error(data.message);
        return;
      }

      setOtpSent(true);
      setResendTimer(30);
      toast.success("OTP sent", {
        description: `Sent to ${email}.`,
      });
    } catch {
      setIsLoading(false);
      toast.error("Something went wrong while sending OTP.");
    }
  };

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-6 max-w-sm mx-auto">
        <Tabs defaultValue="password" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="password">Password</TabsTrigger>
            <TabsTrigger value="otp">OTP</TabsTrigger>
          </TabsList>

          <TabsContent value="password" className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input type="text" {...field} />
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
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          <TabsContent value="otp" className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="otp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>One-Time Password</FormLabel>
                  <FormControl>
                    <div className="flex items-center gap-2">
                      <InputOTP
                        maxLength={6}
                        {...field}
                        pattern={REGEXP_ONLY_DIGITS}
                      >
                        <InputOTPGroup>
                          {[...Array(6)].map((_, i) => (
                            <InputOTPSlot key={i} index={i} />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={!isEmailValid || isLoading || resendTimer > 0}
                        onClick={handleSendOtp}
                      >
                        {isLoading ? (
                          <span className="flex items-center gap-1">
                            <div className="w-3 h-3 animate-spin border-2 border-muted-foreground border-t-transparent rounded-full" />
                            Sending...
                          </span>
                        ) : resendTimer > 0 ? (
                          `Resend in ${resendTimer}s`
                        ) : otpSent ? (
                          "Resend"
                        ) : (
                          "Send OTP"
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>
        </Tabs>

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending && !isPlayUser ? (
            <div className="flex items-center justify-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Logging in...
            </div>
          ) : (
            "Login"
          )}
        </Button>

        <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
          <span className="bg-background text-muted-foreground relative z-10 px-2">
            Or try the app
          </span>
        </div>

        <input type="hidden" name="playUser" value={String(isPlayUser)} />

        <PlayButton
          isLoading={isPending}
          isPlayUser={isPlayUser}
          onClick={() => {
            setIsPlayUser(true);
          }}
        />

        <div className="flex flex-row gap-2 text-sm justify-center">
          <span className="text-muted-foreground">New to Stratifyr?</span>
          <Link href="/signup" className="hover:underline">
            Create an account
          </Link>
        </div>
      </form>
    </Form>
  );
}
