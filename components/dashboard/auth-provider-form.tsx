"use client";

import { useActionState, useEffect, useRef } from "react";
import { redirect } from "next/navigation";

import { CircleCheck } from "lucide-react";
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
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [formState]);

  useEffect(() => {
    if (formState?.message && !formState?.success) {
      toast.error(formState.message);
    }

    const timer = setTimeout(() => {
      redirect("/login");
    }, 10000);

    return () => clearTimeout(timer);
  }, [formState]);

  return (
    <>
      <EmptyTitle className="flex flex-row gap-2 items-center">
        {formState?.redirect ? (
          <CircleCheck size={20} className="text-profit" />
        ) : (
          <Spinner />
        )}
        Signing you in with {provider.toUpperCase()}
      </EmptyTitle>
      <EmptyDescription>
        {formState?.redirect ? (
          <div className="flex flex-row gap-2 items-center">
            <Spinner />
            Logging in...
          </div>
        ) : (
          <>
            {" "}
            We’re securely connecting your account. Please don’t refresh the
            page.{" "}
          </>
        )}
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
