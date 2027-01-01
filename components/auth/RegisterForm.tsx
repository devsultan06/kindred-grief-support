"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, HeartHandshake, MessageCircleHeart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PasswordField, SelectField, TextField } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import { RadioCards, type RadioCardOption } from "@/components/ui/RadioCards";
import { FullPageLoader } from "@/components/ui/Spinner";
import { useAuth } from "@/components/providers/AuthProvider";
import { GENDER_OPTIONS, MIN_MEMBER_AGE, RELIGION_OPTIONS } from "@/lib/constants";
import { RegisterSchema, type RegisterInput, type RegisterOutput } from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";
import { cn } from "@/lib/utils/cn";
import type { Classification } from "@/types";
import { PasswordChecklist } from "./PasswordChecklist";
import { useRedirectIfSignedIn } from "./useRedirectIfSignedIn";

const STEP_FIELDS: (keyof RegisterInput)[][] = [
  ["fullName", "username", "email", "password", "confirmPassword"],
  ["age", "gender", "religion", "classification", "consent"],
];

const CLASSIFICATION_CHOICES: RadioCardOption<Classification>[] = [
  { value: "non-bereaved", label: "I'm not currently grieving", description: "You'll have access to the AI companion and human counsellors.", icon: MessageCircleHeart },
  { value: "bereaved", label: "I've recently lost someone", description: "We'll connect you with human counsellors who specialise in grief.", icon: HeartHandshake },
];

export function RegisterForm() {
  const router = useRouter();
  const { signIn } = useAuth();
  const { checking } = useRedirectIfSignedIn();
  const [step, setStep] = useState<0 | 1>(0);
  const { register, handleSubmit, trigger, watch, formState: { errors } } = useForm<RegisterInput, unknown, RegisterOutput>({
    resolver: zodResolver(RegisterSchema),
    mode: "onTouched",
  });
  const password = watch("password") ?? "";

  const mutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (user) => {
      signIn(user);
      router.replace("/dashboard?welcome=1");
    },
  });

  if (checking && !mutation.isSuccess) return <FullPageLoader />;

  async function goToStepTwo() {
    if (await trigger(STEP_FIELDS[0])) setStep(1);
  }

  return (
    <>
      <div className="mb-8 flex items-center gap-2" role="progressbar" aria-valuemin={1} aria-valuemax={2} aria-valuenow={step + 1} aria-label={`Step ${step + 1} of 2`}>
        {[0, 1].map((i) => <span key={i} className={cn("h-1 flex-1 rounded-full transition", i <= step ? "bg-forest-700" : "bg-sand")} />)}
      </div>
      <h1 className="font-serif text-4xl tracking-tight text-forest-900">{step === 0 ? "Create your account" : "A little about you"}</h1>
      <p className="mt-2 text-ink-muted">{step === 0 ? "It only takes a couple of minutes." : "This helps us offer support that suits you."}</p>

      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-8 space-y-5" noValidate>
        {mutation.isError && <Alert tone="error">{mutation.error.message}</Alert>}

        {/* Both steps stay mounted so values survive going back; `hidden` removes the inactive one from the a11y tree. */}
        <div className="space-y-5" hidden={step !== 0}>
          <TextField label="Full name" autoComplete="name" placeholder="e.g. Tolu Adebayo" error={errors.fullName?.message} {...register("fullName")} />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Username" autoComplete="username" placeholder="tolu" error={errors.username?.message} {...register("username")} />
            <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
          </div>
          <PasswordField label="Password" autoComplete="new-password" error={errors.password?.message} hint={<PasswordChecklist value={password} />} {...register("password")} />
          <PasswordField label="Confirm password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          <Button className="w-full" size="lg" onClick={goToStepTwo}>Continue</Button>
        </div>

        <div className="space-y-5" hidden={step !== 1}>
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField label="Age" type="number" inputMode="numeric" min={MIN_MEMBER_AGE} error={errors.age?.message} {...register("age")} />
            <SelectField label="Gender" placeholder="Select" options={GENDER_OPTIONS} error={errors.gender?.message} {...register("gender")} />
            <SelectField label="Religion" placeholder="Select" options={RELIGION_OPTIONS} error={errors.religion?.message} {...register("religion")} />
          </div>
          <RadioCards legend="Which best describes you right now?" options={CLASSIFICATION_CHOICES} error={errors.classification?.message} {...register("classification")} />
          <div>
            <label className="flex items-start gap-3 text-sm text-ink-soft">
              <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-line accent-forest-700" aria-invalid={!!errors.consent} {...register("consent")} />
              <span>I understand Kindred is a support platform, not a medical or emergency service.</span>
            </label>
            {errors.consent && <p role="alert" className="mt-1.5 text-[13px] text-rose-600">{errors.consent.message}</p>}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="lg" onClick={() => setStep(0)} aria-label="Back to account details"><ArrowLeft className="h-4 w-4" /></Button>
            <Button type="submit" size="lg" className="flex-1" loading={mutation.isPending || mutation.isSuccess}>{mutation.isPending ? "Creating account…" : "Create account"}</Button>
          </div>
        </div>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">Already have an account? <Link href="/login" className="font-medium text-forest-700 hover:underline">Sign in</Link></p>
    </>
  );
}
