"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { PasswordField, TextField } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import { FullPageLoader } from "@/components/ui/Spinner";
import { useAuth } from "@/components/providers/AuthProvider";
import { safeNextPath } from "@/lib/auth/redirects";
import { LoginSchema, type LoginInput } from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";
import type { Role } from "@/types";
import { DemoAccounts } from "./DemoAccounts";
import { useRedirectIfSignedIn } from "./useRedirectIfSignedIn";

const COPY: Record<Role, { title: string; subtitle: string }> = {
  user: { title: "Welcome back", subtitle: "Sign in to continue to your Kindred space." },
  admin: { title: "Admin sign in", subtitle: "Restricted to platform administrators." },
  counsellor: { title: "Counsellor sign in", subtitle: "Access your sessions and member conversations." },
};

export function LoginForm({ role }: { role: Role }) {
  const router = useRouter();
  const params = useSearchParams();
  const { signIn } = useAuth();
  const { checking } = useRedirectIfSignedIn(role);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<LoginInput>({ resolver: zodResolver(LoginSchema) });

  const mutation = useMutation({
    mutationFn: (values: LoginInput) => authService.login(values, role),
    onSuccess: (user) => {
      signIn(user);
      router.replace(safeNextPath(params.get("next"), user.role));
    },
  });

  if (checking && !mutation.isSuccess) return <FullPageLoader />;

  return (
    <>
      <h1 className="font-serif text-4xl tracking-tight text-forest-900">{COPY[role].title}</h1>
      <p className="mt-2 text-ink-muted">{COPY[role].subtitle}</p>
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-8 space-y-5" noValidate>
        {mutation.isError && <Alert tone="error">{mutation.error.message}</Alert>}
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <div>
          <PasswordField label="Password" autoComplete="current-password" placeholder="Your password" error={errors.password?.message} {...register("password")} />
          {role === "user" && (
            <div className="mt-2 text-right"><Link href="/forgot-password" className="text-sm text-forest-700 hover:underline">Forgot password?</Link></div>
          )}
        </div>
        <Button type="submit" className="w-full" size="lg" loading={mutation.isPending || mutation.isSuccess}>{mutation.isPending ? "Signing in…" : "Sign in"}</Button>
      </form>
      {role === "user" && (
        <p className="mt-6 text-center text-sm text-ink-muted">New to Kindred? <Link href="/register" className="font-medium text-forest-700 hover:underline">Create an account</Link></p>
      )}
      <DemoAccounts role={role} onPick={(email, password) => { setValue("email", email, { shouldValidate: true }); setValue("password", password, { shouldValidate: true }); }} />
    </>
  );
}
