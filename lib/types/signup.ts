import {z} from "zod";

export type Signup = {
  token: string
}

export type SignupCreate = {
  name: string;
  userName: string;
  password: string;
  email: string;
  otp: string;
};

export const SignupSchema = z.object({
  name: z.string().min(3, "Must be more than 3 characters"),
  userName: z.string().min(3, "Must be more than 3 characters"),
  password: z.string().min(3, "Must be more than 8 characters"),
  email: z.string().email(""),
  otp: z.string().length(6, "")
});