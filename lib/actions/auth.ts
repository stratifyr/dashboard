'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { loginWithCredentials } from "@/lib/api/login";
import { getPortfolios } from "@/lib/api/portfolio"
import { Portfolio } from "@/lib/types/portfolio"
import {LoginSchema} from "@/lib/types/login";

export type FormState = {
  errors?: {
    username?: string[]
    password?: string[]
  }
  message?: string
} | undefined

export async function login(prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = LoginSchema.safeParse({
    username: formData.get('username'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { username, password } = parsed.data
  let portfolios: Portfolio[] | null = []

  try {
    const token = await loginWithCredentials(username, password)
    const cookieStore = await cookies()

    cookieStore.set('token', token, {
      httpOnly: true,
      secure: false, // consider setting to true in production
      maxAge: 60 * 60 * 24,
      path: '/',
      sameSite: 'lax',
    })

    portfolios = await getPortfolios()

  } catch (error) {
    return {
      message: error instanceof Error ? error.message : 'something went wrong!',
    }
  }


  if (portfolios) {
    portfolios?.length > 0
      ? redirect("/explore/securities")
      : redirect(`/portfolios/${portfolios[0].id}/holdings`)
  }

  redirect("/explore/securities")
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("token")

  redirect("/login")
}
