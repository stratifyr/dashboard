"use client";

import { useActionState, useEffect, useRef } from "react";

import { CircleCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { loginWithAuthProvider } from "@/lib/actions/auth";
import { FormState } from "@/lib/types/form-state";

import { EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";

type AuthProviderFormProps = {
  provider: string;
  params: { [key: string]: string | string[] | undefined };
};

export function AuthProviderForm({ provider, params }: AuthProviderFormProps) {
  const initialState: FormState = {};
  const [formState, formAction] = useActionState(
    loginWithAuthProvider,
    initialState,
  );

  const router = useRouter();
  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    if (hasSubmittedRef.current) return;

    hasSubmittedRef.current = true;

    const form = document.getElementById(
      "authProviderLoginForm",
    ) as HTMLFormElement | null;
    form?.requestSubmit();
  }, []);

  useEffect(() => {
    if (formState?.redirect) {
      const timer = setTimeout(() => {
        if (formState.redirect != null) {
          window.location.href = formState.redirect;
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [formState]);

  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);

      const timer = setTimeout(() => {
        router.replace("/signin");
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [formState, router]);

  return (
    <>
      <EmptyTitle className="flex flex-row items-center gap-2 text-2xl font-semibold tracking-tight">
        {formState?.redirect ? (
          <CircleCheck size={20} className="text-profit" />
        ) : (
          <Spinner />
        )}
        Signing you in
      </EmptyTitle>
      <EmptyDescription>
        <>
          {" "}
          We’re securely connecting your account. Please don’t refresh the
          page.{" "}
        </>
      </EmptyDescription>
      <form action={formAction} id="authProviderLoginForm">
        <button type="submit" />
        <input type="hidden" name="provider" value={provider} />

        {Object.entries(params).map(([key, value]) =>
          typeof value === "string" ? (
            <input
              key={key}
              type="hidden"
              name={`params.${key}`}
              value={value}
            />
          ) : null,
        )}
      </form>
    </>
  );
}
