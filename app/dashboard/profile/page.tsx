"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { useAuth, useRequiredUser } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { Alert, PageHeader } from "@/components/ui/Feedback";
import { Badge } from "@/components/ui/Badge";
import { ProfileSchema, type ProfileInput, type ProfileOutput } from "@/lib/validations/auth";
import { classificationLabel, formatDate } from "@/lib/utils/format";
import { userService } from "@/services/user.service";

export default function ProfilePage() {
  const user = useRequiredUser();
  const { setUser, permissions } = useAuth();
  const { register, handleSubmit, formState: { errors, isDirty }, reset } = useForm<ProfileInput, unknown, ProfileOutput>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: { fullName: user.fullName, username: user.username, email: user.email, age: user.age ?? 18, religion: user.religion ?? "christian", gender: user.gender ?? "female" },
  });

  const mutation = useMutation({
    mutationFn: (v: ProfileOutput) => userService.updateProfile(user.id, v),
    onSuccess: (updated) => {
      setUser(updated);
      reset({ fullName: updated.fullName, username: updated.username, email: updated.email, age: updated.age, religion: updated.religion, gender: updated.gender });
    },
  });

  return (
    <>
      <PageHeader eyebrow="Account" title="Your profile" description="Keep your details up to date. Only you and platform administrators can see this information." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="card space-y-5 p-6 sm:p-8" noValidate>
          {mutation.isSuccess && !isDirty && <Alert tone="success">Your profile has been updated.</Alert>}
          {mutation.isError && <Alert tone="error">{mutation.error.message}</Alert>}
          <TextField label="Full name" error={errors.fullName?.message} {...register("fullName")} />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Username" error={errors.username?.message} {...register("username")} />
            <TextField label="Email" type="email" error={errors.email?.message} {...register("email")} />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField label="Age" type="number" error={errors.age?.message} {...register("age")} />
            <SelectField label="Gender" options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} {...register("gender")} />
            <SelectField label="Religion" options={[{ value: "christian", label: "Christian" }, { value: "muslim", label: "Muslim" }]} {...register("religion")} />
          </div>
          <div className="flex justify-end gap-3 border-t border-line pt-5">
            <Button variant="ghost" disabled={!isDirty} onClick={() => reset()}>Discard</Button>
            <Button type="submit" loading={mutation.isPending} disabled={!isDirty}>Save changes</Button>
          </div>
        </form>
        <aside className="space-y-4">
          <div className="card p-6 text-center">
            <Avatar name={user.fullName} size="xl" className="mx-auto" />
            <p className="mt-4 font-serif text-xl text-forest-900">{user.fullName}</p>
            <p className="text-sm text-ink-muted">@{user.username} · joined {formatDate(user.createdAt)}</p>
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-2"><Lock className="h-4 w-4 text-ink-muted" /><h2 className="text-sm font-medium text-ink">Membership type</h2></div>
            <Badge tone="sage" className="mt-3">{classificationLabel(user.classification)}</Badge>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">Your membership type decides which services are available and can&apos;t be changed here. Contact support if your circumstances change.</p>
            <ul className="mt-4 space-y-1.5 text-sm">
              <li className="flex justify-between"><span className="text-ink-muted">AI companion</span><span className="font-medium">{permissions.canAccessAI ? "Included" : "Not included"}</span></li>
              <li className="flex justify-between"><span className="text-ink-muted">Human counselling</span><span className="font-medium">{permissions.canAccessCounselling ? "Included" : "Not included"}</span></li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
