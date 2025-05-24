'use client'

import { useActionState } from 'react'
import { loginAction } from './loginAction'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function LoginForm() {
  const [formState, formAction, isPending] = useActionState(loginAction, undefined)

  return (
    <form action={formAction} className="space-y-6 max-w-sm mx-auto">
      <div className="grid gap-2">
        <Label htmlFor="username">Username</Label>
        <Input id="username" name="username" required />
        {formState?.errors?.username && (
          <p className="text-sm text-red-500">{formState.errors.username[0]}</p>
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required />
        {formState?.errors?.password && (
          <p className="text-sm text-red-500">{formState.errors.password[0]}</p>
        )}
      </div>

      {formState?.message && (
        <p className="text-sm text-red-500">{formState.message}</p>
      )}

      <Button type="submit" disabled={isPending} className="w-full">
        Login
      </Button>
    </form>
  )
}
