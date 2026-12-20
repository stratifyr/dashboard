"use client";

import { useActionState, useEffect, useRef } from "react";
import { CircleCheck } from "lucide-react";

import { EmptyDescription, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { createUserBroker } from "@/lib/actions/user-broker";
import { User } from "@/lib/types/user";
import { FormState } from "@/lib/types/form-state";

type UserBrokerFormProps = {
  user: User;
  broker: string;
  params: { [key: string]: string | string[] | undefined };
};

export function UserBrokerForm({ user, broker, params }: UserBrokerFormProps) {
  const initialState: FormState = {};
  const [formState, formAction] = useActionState(
    createUserBroker,
    initialState,
  );

  const hasSubmittedRef = useRef(false);

  useEffect(() => {
    if (hasSubmittedRef.current) return;

    hasSubmittedRef.current = true;

    const form = document.getElementById("authForm") as HTMLFormElement | null;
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

  return (
    <>
      <EmptyTitle className="flex flex-row gap-2 items-center">
        {formState?.redirect ? (
          <CircleCheck size={20} className="text-profit" />
        ) : (
          <Spinner />
        )}
        Authorizing with {broker.toUpperCase()}
      </EmptyTitle>
      <EmptyDescription>
        {formState?.redirect ? (
          <>Redirecting....</>
        ) : (
          <>
            {" "}
            Please wait while we process your request. Do not refresh the
            page.{" "}
          </>
        )}
        {formState?.message && (
          <p className="text-sm text-destructive">{formState.message}</p>
        )}
      </EmptyDescription>
      <form action={formAction} id="authForm">
        <button type="submit" />
        <input type="hidden" name="userId" value={user.id.toString()} />
        <input type="hidden" name="broker" value={broker} />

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
