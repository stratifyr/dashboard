import { z } from "zod";

export type Login = {
  token: string;
};

export const LoginSchema = z.object({
  username: z.string().trim().nonempty("Please enter your email"),
  password: z.string().trim().nonempty("Please enter your password"),
  playUser: z.boolean().optional(),
});
