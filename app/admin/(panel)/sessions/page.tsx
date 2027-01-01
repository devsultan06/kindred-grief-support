"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { SessionStatusBadge } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { FilterSelect, SearchInput } from "@/components/ui/Filters";
import { Modal } from "@/components/ui/Modal";
import { TablePagination } from "@/components/ui/Pagination";
import { Table, TableCard, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { paginate } from "@/lib/pagination";
import { queryKeys } from "@/lib/query/keys";
import { capitalise, classificationLabel, formatDate, formatDateTime, formatTime } from "@/lib/utils/format";
import { counsellingService, type SessionWithPeople } from "@/services/counselling.service";
import type { SessionStatus, SessionType } from "@/types";

export default function AdminSessionsPage() {
  const { data, isLoading } = useQuery({ queryKey: queryKeys.sessions.everything, queryFn: counsellingService.listAll });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<SessionStatus | "all">("all");
  const [type, setType] = useState<SessionType | "all">("all");
  const [counsellor, setCounsellor] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<SessionWithPeople | null>(null);

  const counsellorOptions = useMemo(() => [{ value: "all", label: "All counsellors" }, ...Array.from(new Map((data ?? []).map((s) => [s.counsellorId, s.counsellor.name])).entries()).map(([value, label]) => ({ value, label }))], [data]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data ?? []).filter((s) => (status === "all" || s.status === status) && (type === "all" || s.type === type) && (counsellor === "all" || s.counsellorId === counsellor) && (!q || `${s.userName} ${s.counsellor.name} ${s.topic}`.toLowerCase().includes(q)));
  }, [data, search, status, type, counsellor]);
  const { items, pagination } = paginate(filtered, page, 10);
  const resetPage = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setPage(1); };

  return (
    <>
      <PageHeader eyebrow="Administration" title="Sessions" description="All counselling sessions across the platform." />
      <TableCard
        title="Counselling sessions"
        description={`${filtered.length} sessions`}
        toolbar={
          <>
            <SearchInput id="s-search" value={search} onChange={resetPage(setSearch)} placeholder="Search member, counsellor or topic" />
            <FilterSelect id="s-status" label="Status" value={status} onChange={resetPage(setStatus)} options={[{ value: "all", label: "All statuses" }, ...(["pending", "active", "completed", "declined"] as const).map((s) => ({ value: s, label: capitalise(s) }))]} />
            <FilterSelect id="s-type" label="Type" value={type} onChange={resetPage(setType)} options={[{ value: "all", label: "All types" }, ...(["chat", "voice", "video"] as const).map((s) => ({ value: s, label: capitalise(s) }))]} />
            <FilterSelect id="s-c" label="Counsellor" value={counsellor} onChange={resetPage(setCounsellor)} options={counsellorOptions} />
          </>
        }
      >
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : items.length === 0 ? (
          <div className="p-5"><EmptyState icon={CalendarClock} title="No sessions" description="No sessions match these filters." /></div>
        ) : (
          <>
            <Table minWidth="min-w-[900px]">
              <THead>
                <Th>Member</Th><Th>Assigned counsellor</Th><Th>Type</Th><Th>Date</Th><Th>Time</Th><Th>Status</Th><Th className="text-right"><span className="sr-only">Actions</span></Th>
              </THead>
              <TBody>
                {items.map((s) => (
                  <Tr key={s.id}>
                    <Td><span className="block font-medium text-ink">{s.userName}</span><span className="text-xs text-ink-muted">{s.topic}</span></Td>
                    <Td><span className="flex items-center gap-2"><Avatar name={s.counsellor.name} src={s.counsellor.photo || undefined} size="sm" />{s.counsellor.name}</span></Td>
                    <Td>{capitalise(s.type)}</Td>
                    <Td className="text-ink-muted">{formatDate(s.scheduledAt)}</Td>
                    <Td className="text-ink-muted tabular-nums">{formatTime(s.scheduledAt)}</Td>
                    <Td><SessionStatusBadge status={s.status} /></Td>
                    <Td className="text-right"><button onClick={() => setSelected(s)} className="text-sm font-medium text-forest-700 hover:underline">Details</button></Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
            <TablePagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </TableCard>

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
