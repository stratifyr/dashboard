import {z} from "zod";

export type Login = {
  token: string
}

export const LoginSchema = z.object({
  username: z.string().min(1, { message: 'Please enter username' }),
  password: z.string().min(1, { message: 'Please enter password' }),
})