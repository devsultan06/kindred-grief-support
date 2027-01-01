"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { MailCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { ForgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";

export function ForgotPasswordForm() {
  const { register, handleSubmit, getValues, formState: { errors } } = useForm<ForgotPasswordInput>({ resolver: zodResolver(ForgotPasswordSchema) });
  const mutation = useMutation({ mutationFn: (v: ForgotPasswordInput) => authService.requestPasswordReset(v.email) });

  if (mutation.isSuccess) {
    return (
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-100 text-forest-700"><MailCheck className="h-6 w-6" /></span>
        <h1 className="mt-6 font-serif text-3xl text-forest-900">Check your inbox</h1>
        <p className="mt-3 text-ink-muted">If an account exists for <span className="font-medium text-ink">{getValues("email")}</span>, we&apos;ve sent a link to reset your password.</p>
        <p className="mt-2 text-xs text-ink-muted">(Simulated. No email is actually sent in this prototype.)</p>
        <ButtonLink href="/login" variant="outline" className="mt-8">Back to sign in</ButtonLink>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-serif text-4xl tracking-tight text-forest-900">Reset your password</h1>
      <p className="mt-2 text-ink-muted">Enter the email you registered with and we&apos;ll send you a reset link.</p>
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-8 space-y-5" noValidate>
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <Button type="submit" size="lg" className="w-full" loading={mutation.isPending}>Send reset link</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">Remembered it? <Link href="/login" className="font-medium text-forest-700 hover:underline">Sign in</Link></p>
    </>
  );
}
