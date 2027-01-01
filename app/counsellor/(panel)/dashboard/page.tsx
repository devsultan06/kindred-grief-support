"use client";

import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, Inbox, MessageSquare } from "lucide-react";
import { useCounsellorContext } from "@/components/counsellor/useCounsellorContext";
import { SessionRow } from "@/components/counsellor/SessionRow";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { queryKeys } from "@/lib/query/keys";
import { cn } from "@/lib/utils/cn";
import { firstName } from "@/lib/utils/format";
import { counsellorService } from "@/services/counsellor.service";
import type { Availability } from "@/types";

const availabilityOptions: { value: Availability; label: string; body: string }[] = [
  { value: "available", label: "Available", body: "Accepting new requests" },
  { value: "limited", label: "Limited", body: "A few slots this week" },
  { value: "away", label: "Away", body: "Not taking requests" },
];

export default function CounsellorDashboardPage() {
  const { user, counsellorId, profile, sessions } = useCounsellorContext();
  const qc = useQueryClient();
  const availability = useMutation({
    mutationFn: (a: Availability) => counsellorService.setAvailability(counsellorId, a, user.id),
    onSuccess: (c) => {
      qc.setQueryData(queryKeys.counsellors.detail(counsellorId), c);
      qc.invalidateQueries({ queryKey: queryKeys.counsellors.all });
    },
  });

  const list = sessions.data ?? [];
  const pending = list.filter((s) => s.status === "pending");
  const active = list.filter((s) => s.status === "active");
  const completed = list.filter((s) => s.status === "completed");

  return (
    <>
      <PageHeader eyebrow="Counsellor portal" title={`Welcome back, ${firstName(user.fullName.replace("Dr. ", ""))}`} description="Here's what needs your attention today." />
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Pending requests", value: pending.length, Icon: Inbox },
          { label: "Active conversations", value: active.length, Icon: MessageSquare },
          { label: "Completed sessions", value: completed.length, Icon: CalendarCheck },
        ].map(({ label, value, Icon }) => (
          <div key={label} className="card flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-100 text-forest-700"><Icon className="h-5 w-5" /></span>
            <div><p className="font-serif text-3xl text-forest-900">{sessions.isLoading ? "–" : value}</p><p className="text-sm text-ink-muted">{label}</p></div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-medium text-ink">Pending requests</h2>
              <Link href="/counsellor/sessions" className="text-sm text-forest-700 hover:underline">All sessions</Link>
            </div>
            {sessions.isLoading ? <div className="p-5"><Skeleton className="h-16" /></div> : pending.length === 0 ? (
              <div className="p-5"><EmptyState icon={Inbox} title="You're all caught up" description="New session requests will appear here." /></div>
            ) : <div className="divide-y divide-line">{pending.map((s) => <SessionRow key={s.id} session={s} />)}</div>}
          </section>
          <section className="card overflow-hidden">
            <div className="border-b border-line px-5 py-4"><h2 className="font-medium text-ink">Active conversations</h2></div>
            {active.length === 0 ? <p className="p-5 text-sm text-ink-muted">No active conversations.</p> : <div className="divide-y divide-line">{active.map((s) => <SessionRow key={s.id} session={s} />)}</div>}
          </section>
        </div>
        <aside className="space-y-6">
          <section className="card p-6">
            <h2 className="font-medium text-ink">Your availability</h2>
            <p className="mt-1 text-sm text-ink-muted">Members see this on your profile.</p>
            <div className="mt-4 space-y-2" role="radiogroup" aria-label="Availability">
              {availabilityOptions.map((o) => {
                const selected = profile.data?.availability === o.value;
                return (
                  <button key={o.value} role="radio" aria-checked={selected} disabled={availability.isPending} onClick={() => availability.mutate(o.value)} className={cn("flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition", selected ? "border-forest-600 bg-sage-50" : "border-line hover:border-sage-300")}>
                    <span><span className="block text-sm font-medium text-ink">{o.label}</span><span className="text-xs text-ink-muted">{o.body}</span></span>
                    <span className={cn("h-4 w-4 rounded-full border-2", selected ? "border-forest-700 bg-forest-700 ring-2 ring-inset ring-white" : "border-sand-dark")} />
                  </button>
                );
              })}
            </div>
          </section>
          {profile.data && (
            <section className="card p-6">
              <h2 className="font-medium text-ink">Your profile</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{profile.data.bio}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">{profile.data.expertise.map((e) => <span key={e} className="rounded-full bg-canvas px-2.5 py-1 text-xs text-ink-soft ring-1 ring-line">{e}</span>)}</div>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
