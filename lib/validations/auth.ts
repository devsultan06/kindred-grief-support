import { z } from "zod";
import { MIN_MEMBER_AGE } from "@/lib/constants";

export const passwordRules = [
  { id: "length", label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  { id: "upper", label: "One uppercase letter", test: (v: string) => /[A-Z]/.test(v) },
  { id: "number", label: "One number", test: (v: string) => /\d/.test(v) },
  { id: "symbol", label: "One symbol", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
] as const;

export const LoginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const RegisterSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name"),
    username: z
      .string()
      .trim()
      .min(3, "At least 3 characters")
      .max(20, "20 characters or fewer")
      .regex(/^[a-z0-9._]+$/i, "Letters, numbers, dots and underscores only"),
    email: z.string().trim().min(1, "Enter your email").email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Add an uppercase letter")
      .regex(/\d/, "Add a number")
      .regex(/[^A-Za-z0-9]/, "Add a symbol"),
    confirmPassword: z.string().min(1, "Confirm your password"),
    religion: z.enum(["christian", "muslim"], { message: "Select an option" }),
    gender: z.enum(["male", "female"], { message: "Select an option" }),
    age: z.coerce.number({ message: "Enter your age" }).int().min(MIN_MEMBER_AGE, `You must be ${MIN_MEMBER_AGE} or older`).max(110, "Enter a valid age"),
    classification: z.enum(["bereaved", "non-bereaved"], { message: "Select the option that best describes you" }),
    consent: z.literal(true, { message: "Please confirm you understand" }),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords don't match" });
export type RegisterInput = z.input<typeof RegisterSchema>;
export type RegisterOutput = z.output<typeof RegisterSchema>;

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email address"),
});
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;

export const ProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  username: z.string().trim().min(3, "At least 3 characters").regex(/^[a-z0-9._]+$/i, "Letters, numbers, dots and underscores only"),
  email: z.string().trim().email("Enter a valid email address"),
  age: z.coerce.number().int().min(MIN_MEMBER_AGE, `You must be ${MIN_MEMBER_AGE} or older`).max(110),
  religion: z.enum(["christian", "muslim"]),
  gender: z.enum(["male", "female"]),
});
export type ProfileInput = z.input<typeof ProfileSchema>;
export type ProfileOutput = z.output<typeof ProfileSchema>;

/** Admin edit of a member account. Classification is editable here (and only here). */
export const AdminUserSchema = z.object({
  fullName: z.string().trim().min(2, "Enter a name"),
  email: z.string().trim().email("Enter a valid email address"),
  age: z.coerce.number({ message: "Enter an age" }).int().min(MIN_MEMBER_AGE, `Must be ${MIN_MEMBER_AGE} or older`).max(110, "Enter a valid age"),
  religion: z.enum(["christian", "muslim"]),
  gender: z.enum(["male", "female"]),
  classification: z.enum(["bereaved", "non-bereaved"]),
});
export type AdminUserInput = z.input<typeof AdminUserSchema>;
export type AdminUserOutput = z.output<typeof AdminUserSchema>;
