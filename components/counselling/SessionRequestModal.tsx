"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { MessageSquare, Phone, Video } from "lucide-react";
import { Modal, ModalActions } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField, TextareaField } from "@/components/ui/Field";
import { Alert } from "@/components/ui/Feedback";
import { Avatar } from "@/components/ui/Avatar";
import { RadioCards, type RadioCardOption } from "@/components/ui/RadioCards";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { SESSION_TIME_SLOTS, SESSION_TYPE_LABELS } from "@/lib/constants";
import { queryKeys } from "@/lib/query/keys";
import { toLocalDateInput } from "@/lib/utils/format";
import { SessionRequestSchema, type SessionRequestInput } from "@/lib/validations/counsellor";
import { counsellingService } from "@/services/counselling.service";
import type { Counsellor, SessionType } from "@/types";

const TYPE_OPTIONS: RadioCardOption<SessionType>[] = [
  { value: "chat", label: SESSION_TYPE_LABELS.chat, icon: MessageSquare },
  { value: "voice", label: SESSION_TYPE_LABELS.voice, icon: Phone },
  { value: "video", label: SESSION_TYPE_LABELS.video, icon: Video },
];

const TIME_OPTIONS = SESSION_TIME_SLOTS.map((t) => ({ value: t, label: t }));

function defaultValues(): SessionRequestInput {
  return { type: "chat", topic: "", preferredDate: toLocalDateInput(new Date(Date.now() + 86_400_000)), preferredTime: "10:30" };
}

export function SessionRequestModal({ counsellor, onClose }: { counsellor: Counsellor | null; onClose: () => void }) {
  return (
    <Modal open={!!counsellor} onClose={onClose} title="Request a session" description="Your counsellor confirms the session. In this prototype, confirmation is simulated.">
      {counsellor && <RequestForm counsellor={counsellor} onClose={onClose} />}
    </Modal>
  );
}

function RequestForm({ counsellor, onClose }: { counsellor: Counsellor; onClose: () => void }) {
  const user = useRequiredUser();
  const qc = useQueryClient();
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm<SessionRequestInput>({ resolver: zodResolver(SessionRequestSchema), defaultValues: defaultValues() });

  const mutation = useMutation({
    mutationFn: (v: SessionRequestInput) => counsellingService.requestSession(user.id, counsellor.id, v),
    onSuccess: (session) => {
      qc.invalidateQueries({ queryKey: queryKeys.sessions.all });
      onClose();
      router.push(`/dashboard/counselling/${session.id}?requested=1`);
    },
  });

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-5" noValidate>
      <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
        <Avatar name={counsellor.name} src={counsellor.photo || undefined} size="lg" />
        <div>
          <p className="font-medium text-ink">{counsellor.name}</p>
          <p className="text-sm text-ink-muted">{counsellor.title} · Next: {counsellor.nextSlot}</p>
        </div>
      </div>
      {mutation.isError && <Alert tone="error">{mutation.error.message}</Alert>}
      <RadioCards legend="Session type" layout="row" options={TYPE_OPTIONS} error={errors.type?.message} {...register("type")} />
      <TextareaField label="What would you like support with?" placeholder="A few words is enough." error={errors.topic?.message} {...register("topic")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Preferred date" type="date" min={toLocalDateInput(new Date())} error={errors.preferredDate?.message} {...register("preferredDate")} />
        <SelectField label="Preferred time" options={TIME_OPTIONS} error={errors.preferredTime?.message} {...register("preferredTime")} />
      </div>
      <ModalActions>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={mutation.isPending}>Send request</Button>
      </ModalActions>
    </form>
  );
}
