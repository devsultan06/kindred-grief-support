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
import { useAuth } from "@/components/providers/AuthProvider";
import { RegisterSchema, type RegisterInput, type RegisterOutput } from "@/lib/validations/auth";
import { authService } from "@/services/auth.service";
import { cn } from "@/lib/utils/cn";
import { PasswordChecklist } from "./PasswordChecklist";

const STEP_FIELDS: (keyof RegisterInput)[][] = [
  ["fullName", "username", "email", "password", "confirmPassword"],
  ["age", "gender", "religion", "classification", "consent"],
];

const classificationOptions = [
  { value: "non-bereaved", title: "I'm not currently grieving", body: "You'll have access to the AI companion and human counsellors.", Icon: MessageCircleHeart },
  { value: "bereaved", title: "I've recently lost someone", body: "We'll connect you with human counsellors who specialise in grief.", Icon: HeartHandshake },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [step, setStep] = useState(0);
  const { register, handleSubmit, trigger, watch, setValue, formState: { errors } } = useForm<RegisterInput, unknown, RegisterOutput>({
    resolver: zodResolver(RegisterSchema),
    mode: "onTouched",
  });
  const password = watch("password") ?? "";
  const classification = watch("classification");

  const mutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (user) => {
      setUser(user);
      router.replace("/dashboard?welcome=1");
    },
  });

  async function next() {
    if (await trigger(STEP_FIELDS[0])) setStep(1);
  }

  return (
    <>
      <div className="mb-8 flex items-center gap-2" aria-label={`Step ${step + 1} of 2`}>
        {[0, 1].map((i) => (
          <span key={i} className={cn("h-1 flex-1 rounded-full transition", i <= step ? "bg-forest-700" : "bg-sand")} />
        ))}
      </div>
      <h1 className="font-serif text-4xl tracking-tight text-forest-900">{step === 0 ? "Create your account" : "A little about you"}</h1>
      <p className="mt-2 text-ink-muted">{step === 0 ? "It only takes a couple of minutes." : "This helps us offer support that suits you."}</p>

      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="mt-8 space-y-5" noValidate>
        {mutation.isError && <Alert tone="error">{mutation.error.message}</Alert>}

        <div className={cn("space-y-5", step !== 0 && "hidden")}>
          <TextField label="Full name" autoComplete="name" placeholder="e.g. Tolu Adebayo" error={errors.fullName?.message} {...register("fullName")} />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Username" autoComplete="username" placeholder="tolu" error={errors.username?.message} {...register("username")} />
            <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
          </div>
          <PasswordField label="Password" autoComplete="new-password" error={errors.password?.message} hint={<PasswordChecklist value={password} />} {...register("password")} />
          <PasswordField label="Confirm password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          <Button className="w-full" size="lg" onClick={next}>Continue</Button>
        </div>

        <div className={cn("space-y-5", step !== 1 && "hidden")}>
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField label="Age" type="number" inputMode="numeric" min={16} error={errors.age?.message} {...register("age")} />
            <SelectField label="Gender" placeholder="Select" options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} error={errors.gender?.message} {...register("gender")} />
            <SelectField label="Religion" placeholder="Select" options={[{ value: "christian", label: "Christian" }, { value: "muslim", label: "Muslim" }]} error={errors.religion?.message} {...register("religion")} />
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-ink">Which best describes you right now?</legend>
            <div className="mt-2 grid gap-3">
              {classificationOptions.map(({ value, title, body, Icon }) => (
                <button
                  type="button"
                  key={value}
                  role="radio"
                  aria-checked={classification === value}
                  onClick={() => setValue("classification", value, { shouldValidate: true })}
                  className={cn("flex items-start gap-3.5 rounded-2xl border p-4 text-left transition", classification === value ? "border-forest-600 bg-sage-50 ring-4 ring-sage-100" : "border-line bg-white hover:border-sage-300")}
                >
                  <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", classification === value ? "bg-forest-700 text-white" : "bg-sage-100 text-forest-700")}><Icon className="h-4 w-4" /></span>
                  <span>
                    <span className="block font-medium text-ink">{title}</span>
                    <span className="mt-0.5 block text-sm text-ink-muted">{body}</span>
                  </span>
                </button>
              ))}
            </div>
            {errors.classification && <p role="alert" className="mt-1.5 text-[13px] text-rose-600">{errors.classification.message}</p>}
          </fieldset>
          <label className="flex items-start gap-3 text-sm text-ink-soft">
            <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-line accent-forest-700" {...register("consent")} />
            <span>I understand Kindred is a support platform, not a medical or emergency service.</span>
          </label>
          {errors.consent && <p role="alert" className="-mt-3 text-[13px] text-rose-600">{errors.consent.message}</p>}
          <div className="flex gap-3">
            <Button variant="outline" size="lg" onClick={() => setStep(0)} aria-label="Back"><ArrowLeft className="h-4 w-4" /></Button>
            <Button type="submit" size="lg" className="flex-1" loading={mutation.isPending}>{mutation.isPending ? "Creating account…" : "Create account"}</Button>
          </div>
        </div>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">Already have an account? <Link href="/login" className="font-medium text-forest-700 hover:underline">Sign in</Link></p>
    </>
  );
}
