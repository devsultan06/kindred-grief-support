"use client";

import Link from "next/link";
import { use, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Pencil, UserX } from "lucide-react";
import { ActivityFeed } from "@/components/admin/ActivityFeed";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, SessionStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { Alert, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { Modal, ModalActions } from "@/components/ui/Modal";
import { getUserPermissions } from "@/lib/auth/permissions";
import { CLASSIFICATION_OPTIONS, GENDER_OPTIONS, RELIGION_OPTIONS } from "@/lib/constants";
import { queryKeys } from "@/lib/query/keys";
import { capitalise, classificationLabel, formatDate } from "@/lib/utils/format";
import { userService } from "@/services/user.service";
import { AdminUserSchema, type AdminUserInput, type AdminUserOutput } from "@/lib/validations/auth";
import type { AccountStatus, PublicUser } from "@/types";

export default function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const admin = useRequiredUser();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { data, isLoading, isError, error } = useQuery({ queryKey: queryKeys.admin.user(id), queryFn: () => userService.getDetail(id) });

  const onSaved = () => {
    qc.invalidateQueries({ queryKey: queryKeys.admin.user(id) });
    qc.invalidateQueries({ queryKey: queryKeys.admin.users });
    qc.invalidateQueries({ queryKey: queryKeys.admin.overview });
  };
  const update = useMutation({
    mutationFn: (input: AdminUserOutput) => userService.adminUpdate(id, input, admin.id),
    onSuccess: () => { onSaved(); setEditing(false); },
  });
  const status = useMutation({
    mutationFn: (next: AccountStatus) => userService.setStatus(id, next, admin.id),
    onSuccess: () => { onSaved(); setConfirming(false); },
  });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;
  if (isError || !data) return <EmptyState icon={UserX} title="User not found" description={error?.message ?? "This account doesn't exist."} action={<Link href="/admin/users" className="text-sm text-forest-700 underline">Back to users</Link>} />;

  const { user } = data;
  const perms = getUserPermissions(user);
  const active = user.status === "active";

  return (
    <>
      <Link href="/admin/users" className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />All users</Link>
      {(update.isSuccess || status.isSuccess) && <Alert tone="success" className="mb-5">Changes saved.</Alert>}
      <section className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <Avatar name={user.fullName} size="xl" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-serif text-3xl text-forest-900">{user.fullName}</h1>
            <Badge tone={user.classification === "bereaved" ? "clay" : "sage"}>{classificationLabel(user.classification)}</Badge>
            <Badge tone={active ? "outline" : "rose"} dot>{capitalise(user.status)}</Badge>
          </div>
          <p className="mt-1 text-sm text-ink-muted">@{user.username} · {user.email} · joined {formatDate(user.createdAt)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { update.reset(); setEditing(true); }}><Pencil className="h-4 w-4" />Edit</Button>
          <Button variant={active ? "danger" : "primary"} size="sm" onClick={() => setConfirming(true)}>{active ? "Deactivate" : "Activate"}</Button>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-6">
          <h2 className="font-medium text-ink">Details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {[["Age", user.age], ["Gender", user.gender && capitalise(user.gender)], ["Religion", user.religion && capitalise(user.religion)], ["AI conversations", data.aiConversationCount], ["Counselling sessions", data.sessions.length]].map(([k, v]) => (
              <div key={String(k)} className="flex justify-between"><dt className="text-ink-muted">{k}</dt><dd className="font-medium text-ink">{v ?? "—"}</dd></div>
            ))}
          </dl>
          <h3 className="mt-6 text-sm font-medium text-ink">Effective permissions</h3>
          <ul className="mt-2 space-y-1.5 text-sm">
            <li className="flex justify-between"><span className="text-ink-muted">AI companion</span><Badge tone={perms.canAccessAI ? "sage" : "neutral"}>{perms.canAccessAI ? "Allowed" : "Blocked"}</Badge></li>
            <li className="flex justify-between"><span className="text-ink-muted">Human counselling</span><Badge tone={perms.canAccessCounselling ? "sage" : "neutral"}>{perms.canAccessCounselling ? "Allowed" : "Blocked"}</Badge></li>
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="font-medium text-ink">Counselling sessions</h2>
          {data.sessions.length === 0 ? <p className="mt-4 text-sm text-ink-muted">No sessions yet.</p> : (
            <ul className="mt-4 space-y-3">
              {data.sessions.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0"><span className="block truncate text-ink">{s.topic}</span><span className="text-xs text-ink-muted">{capitalise(s.type)} · {formatDate(s.scheduledAt)}</span></span>
                  <SessionStatusBadge status={s.status} />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-5 text-xs text-ink-muted">Message content is private and not visible to administrators.</p>
        </section>
        <section className="card p-6">
          <h2 className="font-medium text-ink">Activity</h2>
          <div className="mt-4"><ActivityFeed items={data.activity} empty="No recorded activity." /></div>
        </section>
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title="Edit member" description="Changing classification immediately updates this member's permissions.">
        {editing && <EditUserForm user={user} onCancel={() => setEditing(false)} onSave={(v) => update.mutate(v)} saving={update.isPending} error={update.error?.message} />}
      </Modal>
      <Modal open={confirming} onClose={() => setConfirming(false)} title={active ? "Deactivate account?" : "Activate account?"} description={active ? `${user.fullName} will be signed out and unable to sign in until reactivated.` : `${user.fullName} will be able to sign in again.`}>
        {status.isError && <Alert tone="error" className="mb-4">{status.error.message}</Alert>}
        <ModalActions>
          <Button variant="ghost" onClick={() => setConfirming(false)}>Cancel</Button>
          <Button variant={active ? "danger" : "primary"} loading={status.isPending} onClick={() => status.mutate(active ? "deactivated" : "active")}>{active ? "Deactivate" : "Activate"}</Button>
        </ModalActions>
      </Modal>
    </>
  );
}

function EditUserForm({ user, onCancel, onSave, saving, error }: { user: PublicUser; onCancel: () => void; onSave: (v: AdminUserOutput) => void; saving: boolean; error?: string }) {
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<AdminUserInput, unknown, AdminUserOutput>({
    resolver: zodResolver(AdminUserSchema),
    defaultValues: { fullName: user.fullName, email: user.email, age: user.age ?? "", religion: user.religion ?? "christian", gender: user.gender ?? "female", classification: user.classification ?? "non-bereaved" },
  });
  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit(onSave)}>
      {error && <Alert tone="error">{error}</Alert>}
      <TextField label="Full name" error={errors.fullName?.message} {...register("fullName")} />
      <TextField label="Email" type="email" error={errors.email?.message} {...register("email")} />
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Age" type="number" inputMode="numeric" error={errors.age?.message} {...register("age")} />
        <SelectField label="Gender" options={GENDER_OPTIONS} error={errors.gender?.message} {...register("gender")} />
        <SelectField label="Religion" options={RELIGION_OPTIONS} error={errors.religion?.message} {...register("religion")} />
      </div>
      <SelectField label="Classification" options={CLASSIFICATION_OPTIONS} error={errors.classification?.message} {...register("classification")} />
      <ModalActions>
        <Button variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving} disabled={!isDirty}>Save changes</Button>
      </ModalActions>
    </form>
  );
}
