import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";

import { resetUserPassword } from "@/lib/actions/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function ResetPasswordForm() {
  const [formState, formAction, isPending] = useActionState(
    resetUserPassword,
    undefined,
  );

  const toastShownRef = useRef(false);

  useEffect(() => {
    if (formState?.message && !formState?.errors && !toastShownRef.current) {
      toastShownRef.current = true;
      toast.error(formState.message);
    }
  }, [formState]);

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-2">
        <Label htmlFor="oldPassword">Old Password</Label>
        <Input id="oldPassword" name="oldPassword" type="password" />
        {formState?.errors?.oldPassword && (
          <p className="text-sm text-red-500">
            {formState.errors.oldPassword[0]}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="newPassword">New Password</Label>
        <Input id="newPassword" name="newPassword" type="password" />
        {formState?.errors?.newPassword && (
          <p className="text-sm text-red-500">
            {formState.errors.newPassword[0]}
          </p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="confirmPassword">Confirm Password</Label>
        <Input id="confirmPassword" name="confirmPassword" type="password" />
        {formState?.errors?.confirmPassword && (
          <p className="text-sm text-red-500">
            {formState.errors.confirmPassword[0]}
          </p>
        )}
      </div>

      <Button type="submit" disabled={isPending} className="w-full">
        Reset
      </Button>
    </form>
  );
}
