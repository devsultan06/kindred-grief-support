"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";
import { useAuth, useRequiredUser } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Alert, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { Toggle } from "@/components/ui/Toggle";
import { queryKeys } from "@/lib/query/keys";
import { settingsService } from "@/services/settings.service";
import type { AppSettings } from "@/types";

export default function AdminSettingsPage() {
  const admin = useRequiredUser();
  const { refresh } = useAuth();
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: queryKeys.admin.settings, queryFn: settingsService.get });
  const [draft, setDraft] = useState<AppSettings | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const form = draft ?? data;

  const save = useMutation({ mutationFn: settingsService.update, onSuccess: (s) => { qc.setQueryData(queryKeys.admin.settings, s); setDraft(null); } });
  const reset = useMutation({ mutationFn: settingsService.resetDemoData, onSuccess: () => { qc.clear(); refresh(); setConfirmReset(false); setDraft(null); } });

  if (!form) return <Skeleton className="h-96" />;
  const set = (patch: Partial<AppSettings>) => setDraft({ ...form, ...patch });

  return (
    <>
      <PageHeader eyebrow="Administration" title="Settings" description="Platform preferences and your administrator profile." />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-6 sm:p-8">
          <h2 className="font-medium text-ink">Platform</h2>
          {save.isSuccess && !draft && <Alert tone="success" className="mt-4">Settings saved.</Alert>}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField label="Platform name" value={form.platformName} onChange={(e) => set({ platformName: e.target.value })} />
            <TextField label="Support email" value={form.supportEmail} onChange={(e) => set({ supportEmail: e.target.value })} />
          </div>
          <div className="mt-4 divide-y divide-line border-y border-line">
            <Toggle label="Allow new registrations" description="When off, the registration form will refuse new accounts." checked={form.allowRegistrations} onChange={(v) => set({ allowRegistrations: v })} />
            <Toggle label="AI companion enabled" description="Temporarily disable the AI companion for all non-bereaved members. Bereaved members never have access." checked={form.aiCompanionEnabled} onChange={(v) => set({ aiCompanionEnabled: v })} />
            <Toggle label="Auto-assign counsellors" description="Suggest a counsellor automatically when a member requests help (illustrative)." checked={form.counsellorAutoAssign} onChange={(v) => set({ counsellorAutoAssign: v })} />
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="ghost" disabled={!draft} onClick={() => setDraft(null)}>Discard</Button>
            <Button disabled={!draft} loading={save.isPending} onClick={() => draft && save.mutate(draft)}>Save settings</Button>
          </div>
        </section>
        <aside className="space-y-6">
          <section className="card p-6">
            <h2 className="font-medium text-ink">Administrator profile</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-ink-muted">Name</dt><dd className="font-medium">{admin.fullName}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-muted">Email</dt><dd className="font-medium">{admin.email}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-muted">Role</dt><dd className="font-medium">Administrator</dd></div>
            </dl>
          </section>
          <section className="card p-6">
            <h2 className="font-medium text-ink">Demo data</h2>
            <p className="mt-2 text-sm text-ink-muted">Restore the original seed users, counsellors, sessions and conversations. Everything is stored in this browser only.</p>
            <Button variant="outline" className="mt-4" onClick={() => setConfirmReset(true)}><RotateCcw className="h-4 w-4" />Reset demo data</Button>
          </section>
        </aside>
      </div>
      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?" description="All changes made in this browser (new accounts, messages, edits) will be replaced with the original seed data.">
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button>
          <Button variant="danger" loading={reset.isPending} onClick={() => reset.mutate()}>Reset data</Button>
        </div>
      </Modal>
    </>
  );
}
