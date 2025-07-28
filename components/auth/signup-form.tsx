"use client";

import {useActionState, useState} from "react";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import { z } from "zod";
import {CircleCheck} from "lucide-react";

import {signupUser} from "@/lib/actions/signup";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {InputOTP, InputOTPGroup, InputOTPSlot} from "@/components/ui/input-otp";
import {SignupSchema} from "@/lib/types/signup";

export function SignupForm() {
  const schema = SignupSchema;
  const [formState, formAction, isPending] = useActionState(signupUser, undefined);
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);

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

  const handleSendOtp = async () => {
    const email = form.getValues("email");
    const emailState = form.getFieldState("email");
    setIsLoading(true)

    if (!email || emailState.error) return;

    try {
      const res = await fetch("/api/email-verification-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      setIsLoading(false)
      if (!res.ok) {
        const data = await res.json();
        setOtpError(data.message || "failed to send OTP");
        return;
      }

      setOtpSent(true);
      setOtpError(null);
    } catch (err) {
      setOtpError("something went wrong");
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
                <Input
                  type="text"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="userName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input
                  type="text"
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
              <FormControl>
                <Input
                  type="password"
                  {...field}
                />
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
                />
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
                    disabled={!isEmailValid || isLoading}
                    onClick={handleSendOtp}
                  >
                    {isLoading ? "sending..." : otpSent ? "Resend" : "Send OTP"}
                  </Button>
                </FormLabel>
                <FormControl>
                  <InputOTP maxLength={6} {...field}>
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
        {otpError && <p className="text-sm text-red-500">{otpError}</p>}

        {formState?.message && (
          <p className="text-sm text-red-500">{formState.message}</p>
        )}

        <div className="flex flex-row gap-2 items-center">
          <Button
            disabled={
              isPending || formState?.success
            }
            type="submit"
            className="w-full"
          >
            Sign Up
          </Button>
          {formState?.success && (
            <CircleCheck size={20} className="text-green-600" />
          )}
        </div>
      </form>
    </Form>
  );
}
