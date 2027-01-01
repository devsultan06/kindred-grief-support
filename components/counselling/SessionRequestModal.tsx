"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { MessageSquare, Phone, Video } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { TextField, TextareaField } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import { Avatar } from "@/components/ui/Avatar";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { queryKeys } from "@/lib/query/keys";
import { SessionRequestSchema, type SessionRequestInput } from "@/lib/validations/counsellor";
import { counsellingService } from "@/services/counselling.service";
import { cn } from "@/lib/utils/cn";
import type { Counsellor, SessionType } from "@/types";

const types: { value: SessionType; label: string; Icon: typeof Phone }[] = [
  { value: "chat", label: "Chat", Icon: MessageSquare },
  { value: "voice", label: "Voice", Icon: Phone },
  { value: "video", label: "Video", Icon: Video },
];

function tomorrow() {
  const d = new Date(Date.now() + 86_400_000);
  return d.toISOString().slice(0, 10);
}

export function SessionRequestModal({ counsellor, onClose }: { counsellor: Counsellor | null; onClose: () => void }) {
  const user = useRequiredUser();
  const qc = useQueryClient();
  const router = useRouter();
  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<SessionRequestInput>({
    resolver: zodResolver(SessionRequestSchema),
    defaultValues: { type: "chat", topic: "", preferredDate: tomorrow() },
  });
  const type = watch("type");

  const mutation = useMutation({
    mutationFn: (v: SessionRequestInput) => counsellingService.requestSession(user, counsellor!.id, v),
    onSuccess: (session) => {
      qc.invalidateQueries({ queryKey: queryKeys.user.sessions(user.id) });
      reset();
      onClose();
      router.push(`/dashboard/counselling/${session.id}?requested=1`);
    },
  });

  return (
    <Modal open={!!counsellor} onClose={() => { mutation.reset(); onClose(); }} title="Request a session" description="Your counsellor will confirm the session. In this prototype, confirmation is simulated.">
      {counsellor && (
        <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-5" noValidate>
          <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
            <Avatar name={counsellor.name} src={counsellor.photo} size="lg" />
            <div>
              <p className="font-medium text-ink">{counsellor.name}</p>
              <p className="text-sm text-ink-muted">{counsellor.title} · Next: {counsellor.nextSlot}</p>
            </div>
          </div>
          {mutation.isError && <Alert tone="error">{mutation.error.message}</Alert>}
          <fieldset>
            <legend className="text-sm font-medium text-ink">Session type</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {types.map(({ value, label, Icon }) => (
                <button key={value} type="button" role="radio" aria-checked={type === value} onClick={() => setValue("type", value)} className={cn("flex flex-col items-center gap-1.5 rounded-xl border py-3 text-sm transition", type === value ? "border-forest-600 bg-sage-50 text-forest-800" : "border-line text-ink-soft hover:border-sage-300")}>
                  <Icon className="h-4 w-4" />{label}
                </button>
              ))}
            </div>
          </fieldset>
          <TextareaField label="What would you like support with?" placeholder="A few words is enough." error={errors.topic?.message} {...register("topic")} />
          <TextField label="Preferred date" type="date" min={new Date().toISOString().slice(0, 10)} error={errors.preferredDate?.message} {...register("preferredDate")} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={mutation.isPending}>Send request</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
