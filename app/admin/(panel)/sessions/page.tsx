"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { SessionStatusBadge } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { queryKeys } from "@/lib/query/keys";
import { capitalise, classificationLabel, formatDate, formatDateTime, formatTime } from "@/lib/utils/format";
import { counsellingService, type SessionWithPeople } from "@/services/counselling.service";
import type { SessionStatus, SessionType } from "@/types";

const selectCls = "h-10 rounded-full border border-line bg-white px-4 text-sm text-ink-soft focus:border-forest-500 focus:outline-none";

export default function AdminSessionsPage() {
  const { data, isLoading } = useQuery({ queryKey: queryKeys.admin.sessions, queryFn: counsellingService.listAll });
  const [status, setStatus] = useState<SessionStatus | "all">("all");
  const [type, setType] = useState<SessionType | "all">("all");
  const [counsellor, setCounsellor] = useState("all");
  const [selected, setSelected] = useState<SessionWithPeople | null>(null);

  const counsellors = useMemo(() => Array.from(new Map((data ?? []).map((s) => [s.counsellorId, s.counsellor.name])).entries()), [data]);
  const list = (data ?? []).filter((s) => (status === "all" || s.status === status) && (type === "all" || s.type === type) && (counsellor === "all" || s.counsellorId === counsellor));

  return (
    <>
      <PageHeader eyebrow="Administration" title="Sessions" description="All counselling sessions across the platform." />
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="s-status">Status</label>
        <select id="s-status" className={selectCls} value={status} onChange={(e) => setStatus(e.target.value as SessionStatus | "all")}>
          <option value="all">All statuses</option>{["pending", "active", "completed", "declined"].map((s) => <option key={s} value={s}>{capitalise(s)}</option>)}
        </select>
        <label className="sr-only" htmlFor="s-type">Type</label>
        <select id="s-type" className={selectCls} value={type} onChange={(e) => setType(e.target.value as SessionType | "all")}>
          <option value="all">All types</option>{["chat", "voice", "video"].map((s) => <option key={s} value={s}>{capitalise(s)}</option>)}
        </select>
        <label className="sr-only" htmlFor="s-c">Counsellor</label>
        <select id="s-c" className={selectCls} value={counsellor} onChange={(e) => setCounsellor(e.target.value)}>
          <option value="all">All counsellors</option>{counsellors.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
      <section className="card overflow-hidden">
        {isLoading ? <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12" />)}</div> : list.length === 0 ? (
          <div className="p-5"><EmptyState icon={CalendarClock} title="No sessions" description="No sessions match these filters." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-line bg-canvas text-xs uppercase tracking-wider text-ink-muted">
                <tr>{["Member", "Counsellor", "Type", "Date", "Time", "Status", ""].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((s) => (
                  <tr key={s.id} className="hover:bg-canvas">
                    <td className="px-5 py-3 font-medium text-ink">{s.userName}</td>
                    <td className="px-5 py-3"><span className="flex items-center gap-2"><Avatar name={s.counsellor.name} src={s.counsellor.photo || undefined} size="sm" />{s.counsellor.name}</span></td>
                    <td className="px-5 py-3">{capitalise(s.type)}</td>
                    <td className="px-5 py-3 text-ink-muted">{formatDate(s.scheduledAt)}</td>
                    <td className="px-5 py-3 text-ink-muted">{formatTime(s.scheduledAt)}</td>
                    <td className="px-5 py-3"><SessionStatusBadge status={s.status} /></td>
                    <td className="px-5 py-3 text-right"><button onClick={() => setSelected(s)} className="text-sm text-forest-700 hover:underline">Details</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Session details">
        {selected && (
          <dl className="space-y-3 text-sm">
            {[["Member", `${selected.userName} (${classificationLabel(selected.userClassification)})`], ["Counsellor", selected.counsellor.name], ["Topic", selected.topic], ["Type", capitalise(selected.type)], ["Scheduled", formatDateTime(selected.scheduledAt)], ["Requested", formatDateTime(selected.createdAt)]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 border-b border-line pb-3"><dt className="text-ink-muted">{k}</dt><dd className="text-right font-medium text-ink">{v}</dd></div>
            ))}
            <div className="flex justify-between"><dt className="text-ink-muted">Status</dt><dd><SessionStatusBadge status={selected.status} /></dd></div>
            <p className="pt-2 text-xs text-ink-muted">Conversation content is private to the member and counsellor.</p>
          </dl>
        )}
      </Modal>
    </>
  );
}
