'use server'

import { z } from 'zod'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import {loginWithCredentials} from "@/lib/api/login/login";
import {getPortfolios, Portfolio} from "@/lib/api/porfolio/portfolio"

const LoginSchema = z.object({
  username: z.string().min(2, { message: 'Username must be at least 2 characters' }),
  password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
})

export type FormState = {
  errors?: {
    username?: string[]
    password?: string[]
  }
  message?: string
} | undefined

export async function loginAction(prevState: FormState, formData: FormData): Promise<FormState> {
  const parsed = LoginSchema.safeParse({
    username: formData.get('username'),
    password: formData.get('password'),
  })

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors }
  }

  const { username, password } = parsed.data
  let portfolios: Portfolio[] = []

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


  portfolios.length == 0
    ? redirect("/explore/securities")
    : redirect(`/portfolios/${portfolios[0].id}/holdings`)
}
