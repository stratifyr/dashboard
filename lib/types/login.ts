import { z } from "zod";

export type Login = {
  token: string;
};

export const LoginSchema = z
  .object({
    username: z.string().optional(),
    password: z.string().optional(),
    playUser: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const { username, password, playUser } = data;

    if (!playUser && username == "") {
      ctx.addIssue({
        code: "custom",
        path: ["username"],
        message: "Please enter userName",
      });
    }

    if (!playUser && password == "") {
      ctx.addIssue({
        code: "custom",
        path: ["password"],
        message: "Please enter password",
      });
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
