"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { useCounsellorContext } from "@/components/counsellor/useCounsellorContext";
import { SessionRow } from "@/components/counsellor/SessionRow";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { cn } from "@/lib/utils/cn";
import type { SessionStatus } from "@/types";

const filters: (SessionStatus | "all")[] = ["all", "pending", "active", "completed", "declined"];

export default function CounsellorSessionsPage() {
  const { sessions } = useCounsellorContext();
  const [filter, setFilter] = useState<SessionStatus | "all">("all");
  const list = (sessions.data ?? []).filter((s) => filter === "all" || s.status === filter);

  return (
    <>
      <PageHeader eyebrow="Counsellor portal" title="Sessions" description="Your assigned sessions, requests and history." />
      <div className="mb-5 flex flex-wrap gap-1.5">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("rounded-full px-3.5 py-1.5 text-sm capitalize transition", filter === f ? "bg-forest-700 text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-ink")}>
            {f} {sessions.data && <span className="opacity-70">({f === "all" ? sessions.data.length : sessions.data.filter((s) => s.status === f).length})</span>}
          </button>
        ))}
      </div>
      <section className="card overflow-hidden">
        {sessions.isLoading ? <div className="space-y-3 p-5"><Skeleton className="h-14" /><Skeleton className="h-14" /></div> : list.length === 0 ? (
          <div className="p-5"><EmptyState icon={CalendarClock} title="No sessions" description="Nothing matches this filter yet." /></div>
        ) : <div className="divide-y divide-line">{list.map((s) => <SessionRow key={s.id} session={s} />)}</div>}
      </section>
    </>
  );
}
