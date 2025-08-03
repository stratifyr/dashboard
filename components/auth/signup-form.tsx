"use client";

import { useActionState, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import Link from "next/link";
import { REGEXP_ONLY_DIGITS } from "input-otp";

import { signupUser } from "@/lib/actions/signup";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { SignupSchema } from "@/lib/types/signup";

export function SignupForm() {
  const schema = SignupSchema;
  const [formState, formAction, isPending] = useActionState(
    signupUser,
    undefined,
  );
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      userName: "",
      password: "",
      email: "",
      otp: "",
    },
    mode: "onChange",
  });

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
    const email = form.getValues("email");
    const emailState = form.getFieldState("email");
    setIsLoading(true);

    if (!email || emailState.error) {
      toast.error("Please enter a valid email.");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/email-verification-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      setIsLoading(false);

      if (!res.ok) {
        const data = await res.json();
        toast.error("Failed to send OTP", { description: data.message });
        return;
      }

      setOtpSent(true);
      setResendTimer(30);
      toast.success("OTP sent!", {
        description: `Sent to ${email}. You can request a new one in 30 seconds.`,
      });
    } catch {
      setIsLoading(false);
      toast.error("Something went wrong while sending OTP.");
    }
  };

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-6 max-w-sm mx-auto">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input type="text" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  {...field}
                  onBlur={() => {
                    const isValid =
                      !form.getFieldState("email").error && !!field.value;
                    if (isValid && !otpSent) handleSendOtp();
                  }}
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
              <FormControl>
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="otp"
          render={({ field }) => {
            const email = form.watch("email");
            const emailError = form.getFieldState("email").error;
            const isEmailValid = email && !emailError;

            return (
              <FormItem>
                <FormLabel className="flex justify-between">
                  One-Time Password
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
                </FormLabel>
                <FormControl>
                  <InputOTP
                    maxLength={6}
                    {...field}
                    pattern={REGEXP_ONLY_DIGITS}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} />
                      <InputOTPSlot index={1} />
                      <InputOTPSlot index={2} />
                      <InputOTPSlot index={3} />
                      <InputOTPSlot index={4} />
                      <InputOTPSlot index={5} />
                    </InputOTPGroup>
                  </InputOTP>
                </FormControl>
                <FormDescription>
                  Please enter the one-time password sent to your email.
                </FormDescription>
                <FormMessage />
              </FormItem>
            );
          }}
        />

        <Input name="userName" type="hidden" value={form.getValues("email")} />

        <div className="flex flex-row gap-2 items-center">
          <Button
            disabled={isPending || formState?.success}
            type="submit"
            className="w-full"
          >
            {isPending ? (
              <div className="flex items-center justify-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Signing up...
              </div>
            ) : (
              "Sign up"
            )}
          </Button>
        </div>
        <div className="flex flex-row gap-2 text-sm justify-center">
          <span className="text-muted-foreground">
            Already have an account?
          </span>
          <Link href={"/login"} className="hover:underline">
            Log in
          </Link>
        </div>
      </form>
    </Form>
  );
}
