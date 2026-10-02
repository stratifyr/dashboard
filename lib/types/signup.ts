import { z } from "zod";

export type Signup = {
  token: string;
};

export type SignupCreate = {
  name: string;
  userName: string;
  password: string;
  email: string;
  otp: string;
};

export const SignupSchema = z.object({
  name: z
    .string()
    .nonempty("Please enter name")
    .min(3, "Must be more than 3 characters"),
  userName: z.string().nonempty("Please enter email"),
  password: z
    .string()
    .nonempty("Please enter password")
    .min(8, "Must be more than 8 characters"),
  email: z
    .string()
    .nonempty("Please enter email")
    .email("Please enter a valid email address"),
  otp: z
    .string()
    .nonempty("Please enter otp")
    .length(6, "OTP must be 6 digits"),
});
