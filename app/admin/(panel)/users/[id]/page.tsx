"use client";

import Link from "next/link";
import { use, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Pencil, UserX } from "lucide-react";
import { ActivityFeed } from "@/components/admin/ActivityFeed";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, SessionStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { Alert, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { getUserPermissions } from "@/lib/auth/permissions";
import { queryKeys } from "@/lib/query/keys";
import { capitalise, classificationLabel, formatDate } from "@/lib/utils/format";
import { userService } from "@/services/user.service";
import type { Classification, Gender, PublicUser, Religion } from "@/types";

export default function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const admin = useRequiredUser();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { data, isLoading, isError, error } = useQuery({ queryKey: queryKeys.admin.user(id), queryFn: () => userService.getDetail(id) });

  const update = useMutation({
    mutationFn: (patch: Parameters<typeof userService.adminUpdate>[1]) => userService.adminUpdate(id, patch, admin.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.user(id) });
      qc.invalidateQueries({ queryKey: queryKeys.admin.users });
      qc.invalidateQueries({ queryKey: queryKeys.admin.overview });
      setEditing(false);
      setConfirming(false);
    },
  });

  if (isLoading) return <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;
  if (isError || !data) return <EmptyState icon={UserX} title="User not found" description={error?.message ?? "This account doesn't exist."} action={<Link href="/admin/users" className="text-sm text-forest-700 underline">Back to users</Link>} />;

  const { user } = data;
  const perms = getUserPermissions(user);
  const active = user.status === "active";

  return (
    <>
      <Link href="/admin/users" className="mb-6 inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />All users</Link>
      {update.isSuccess && <Alert tone="success" className="mb-5">Changes saved.</Alert>}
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
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}><Pencil className="h-4 w-4" />Edit</Button>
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

      {editing && <EditUserModal user={user} onClose={() => setEditing(false)} onSave={(p) => update.mutate(p)} saving={update.isPending} error={update.error?.message} />}
      <Modal open={confirming} onClose={() => setConfirming(false)} title={active ? "Deactivate account?" : "Activate account?"} description={active ? `${user.fullName} will be signed out and unable to sign in until reactivated.` : `${user.fullName} will be able to sign in again.`}>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setConfirming(false)}>Cancel</Button>
          <Button variant={active ? "danger" : "primary"} loading={update.isPending} onClick={() => update.mutate({ status: active ? "deactivated" : "active" })}>{active ? "Deactivate" : "Activate"}</Button>
        </div>
      </Modal>
    </>
  );
}

function EditUserModal({ user, onClose, onSave, saving, error }: { user: PublicUser; onClose: () => void; onSave: (p: Partial<PublicUser>) => void; saving: boolean; error?: string }) {
  const [form, setForm] = useState({ fullName: user.fullName, email: user.email, age: String(user.age ?? ""), religion: user.religion ?? "christian", gender: user.gender ?? "female", classification: user.classification ?? "non-bereaved" });
  const valid = form.fullName.trim().length > 1 && /\S+@\S+\.\S+/.test(form.email) && Number(form.age) >= 16;
  return (
    <Modal open onClose={onClose} title="Edit member" description="Changing classification immediately updates this member's permissions.">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (valid) onSave({ fullName: form.fullName.trim(), email: form.email.trim(), age: Number(form.age), religion: form.religion as Religion, gender: form.gender as Gender, classification: form.classification as Classification }); }}>
        {error && <Alert tone="error">{error}</Alert>}
        <TextField label="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} error={form.fullName.trim().length < 2 ? "Enter a name" : undefined} />
        <TextField label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={!/\S+@\S+\.\S+/.test(form.email) ? "Enter a valid email" : undefined} />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField label="Age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} error={Number(form.age) < 16 ? "16+" : undefined} />
          <SelectField label="Gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })} options={[{ value: "female", label: "Female" }, { value: "male", label: "Male" }]} />
          <SelectField label="Religion" value={form.religion} onChange={(e) => setForm({ ...form, religion: e.target.value as Religion })} options={[{ value: "christian", label: "Christian" }, { value: "muslim", label: "Muslim" }]} />
        </div>
        <SelectField label="Classification" value={form.classification} onChange={(e) => setForm({ ...form, classification: e.target.value as Classification })} options={[{ value: "non-bereaved", label: "Non-bereaved" }, { value: "bereaved", label: "Bereaved" }]} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving} disabled={!valid}>Save changes</Button>
        </div>
      </form>
    </Modal>
  );
}
