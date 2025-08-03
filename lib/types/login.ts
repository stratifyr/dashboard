import { z } from "zod";

export type Login = {
  token: string;
};

export const LoginSchema = z
  .object({
    username: z.string().trim().optional(),
    password: z.string().trim().optional(),
    email: z.string().trim().optional(),
    otp: z.string().trim().optional(),
    playUser: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const { username, password, email, otp, playUser } = data;

    if (playUser) return;

    const hasCredentials =
      username && username.length > 0 && password && password.length > 0;
    const hasOtp = email && email.length > 0 && otp && otp.length === 6;

    if (!hasCredentials && !hasOtp) {
      if (!username) {
        ctx.addIssue({
          code: "custom",
          path: ["username"],
          message: "Please enter your username or email",
        });
      }

      if (!password && !otp) {
        ctx.addIssue({
          code: "custom",
          path: ["password"],
          message: "Please enter your password or OTP",
        });
      }

      if (!email && otp) {
        ctx.addIssue({
          code: "custom",
          path: ["email"],
          message: "Please enter a valid email",
        });
      }

      if (email && (!otp || otp.length !== 6)) {
        ctx.addIssue({
          code: "custom",
          path: ["otp"],
          message: "OTP must be 6 digits",
        });
      }

      if (email && !z.string().email().safeParse(email).success) {
        ctx.addIssue({
          code: "custom",
          path: ["email"],
          message: "Email must be valid",
        });
      }
    }
  });

export type ResetPassword = {
  oldPassword: string;
  newPassword: string;
};

export const ResetPasswordSchema = z
  .object({
    oldPassword: z.string().min(1, { message: "Please enter old password" }),
    newPassword: z.string().min(1, { message: "Please enter new password" }),
    confirmPassword: z
      .string()
      .min(1, { message: "Please confirm new password" }),
  })
  .superRefine((data, ctx) => {
    const { newPassword, confirmPassword } = data;

    if (newPassword != confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords don't match",
      });
    }
  });
