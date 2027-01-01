"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField, TextareaField } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import { CounsellorSchema, type CounsellorInput, type CounsellorOutput } from "@/lib/validations/counsellor";
import type { Counsellor } from "@/types";

export function CounsellorFormModal({ open, counsellor, onClose, onSubmit, saving, error }: { open: boolean; counsellor: Counsellor | null; onClose: () => void; onSubmit: (v: CounsellorOutput) => void; saving: boolean; error?: string }) {
  const { register, handleSubmit, formState: { errors } } = useForm<CounsellorInput, unknown, CounsellorOutput>({
    resolver: zodResolver(CounsellorSchema),
    values: counsellor
      ? { name: counsellor.name, title: counsellor.title, email: counsellor.email, bio: counsellor.bio, expertise: counsellor.expertise.join(", "), languages: counsellor.languages.join(", "), yearsExperience: counsellor.yearsExperience, availability: counsellor.availability }
      : { name: "", title: "", email: "", bio: "", expertise: "", languages: "English", yearsExperience: 1, availability: "available" },
  });

  return (
    <Modal open={open} onClose={onClose} title={counsellor ? "Edit counsellor" : "Add counsellor"} width="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error && <Alert tone="error">{error}</Alert>}
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" error={errors.name?.message} {...register("name")} />
          <TextField label="Professional title" error={errors.title?.message} {...register("title")} />
          <TextField label="Email" type="email" error={errors.email?.message} {...register("email")} />
          <TextField label="Years of experience" type="number" error={errors.yearsExperience?.message} {...register("yearsExperience")} />
        </div>
        <TextareaField label="Professional description" error={errors.bio?.message} {...register("bio")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Areas of expertise" placeholder="Comma separated" error={errors.expertise?.message} {...register("expertise")} />
          <TextField label="Languages" placeholder="Comma separated" error={errors.languages?.message} {...register("languages")} />
        </div>
        <SelectField label="Availability" options={[{ value: "available", label: "Available" }, { value: "limited", label: "Limited slots" }, { value: "away", label: "Away" }]} {...register("availability")} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{counsellor ? "Save changes" : "Add counsellor"}</Button>
        </div>
      </form>
    </Modal>
  );
}
