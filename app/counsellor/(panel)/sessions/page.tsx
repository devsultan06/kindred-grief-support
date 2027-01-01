"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarClock, ChevronRight } from "lucide-react";
import { useCounsellorContext } from "@/components/counsellor/useCounsellorContext";
import { Avatar } from "@/components/ui/Avatar";
import { SessionStatusBadge } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { SearchInput } from "@/components/ui/Filters";
import { TablePagination } from "@/components/ui/Pagination";
import { Table, TableCard, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { paginate } from "@/lib/pagination";
import { cn } from "@/lib/utils/cn";
import { capitalise, classificationLabel, formatDate, formatTime } from "@/lib/utils/format";
import type { SessionStatus } from "@/types";

const filters: (SessionStatus | "all")[] = ["all", "pending", "active", "completed", "declined"];

export default function CounsellorSessionsPage() {
  const { sessions } = useCounsellorContext();
  const [filter, setFilter] = useState<SessionStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const all = useMemo(() => sessions.data ?? [], [sessions.data]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter((s) => (filter === "all" || s.status === filter) && (!q || `${s.userName} ${s.topic}`.toLowerCase().includes(q)));
  }, [all, filter, search]);
  const { items, pagination } = paginate(filtered, page, 10);

  return (
    <>
      <PageHeader eyebrow="Counsellor portal" title="Sessions" description="Your assigned sessions, pending requests and history." />
      <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
        {filters.map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} onClick={() => { setFilter(f); setPage(1); }} className={cn("rounded-full px-3.5 py-1.5 text-sm capitalize transition", filter === f ? "bg-forest-700 text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-ink")}>
            {f} <span className="opacity-70">({f === "all" ? all.length : all.filter((s) => s.status === f).length})</span>
          </button>
        ))}
      </div>
      <TableCard title="Session list" description="Only the information needed for the counselling interaction is shown." toolbar={<SearchInput id="cs-search" value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search member or topic" />}>
        {sessions.isLoading ? (
          <div className="space-y-2 p-5"><Skeleton className="h-12" /><Skeleton className="h-12" /></div>
        ) : items.length === 0 ? (
          <div className="p-5"><EmptyState icon={CalendarClock} title="No sessions" description="Nothing matches this filter yet." /></div>
        ) : (
          <>
            <Table minWidth="min-w-[820px]">
              <THead>
                <Th>Member</Th><Th>Topic</Th><Th>Type</Th><Th>Date</Th><Th>Time</Th><Th>Status</Th><Th className="text-right"><span className="sr-only">Open</span></Th>
              </THead>
              <TBody>
                {items.map((s) => (
                  <Tr key={s.id}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={s.userName} size="sm" />
                        <span><span className="block font-medium text-ink">{s.userName}</span><span className="text-xs text-ink-muted">{classificationLabel(s.userClassification)} · {s.userAge ?? "—"} yrs</span></span>
                      </div>
                    </Td>
                    <Td className="max-w-[240px] truncate">{s.topic}</Td>
                    <Td>{capitalise(s.type)}</Td>
                    <Td className="text-ink-muted">{formatDate(s.scheduledAt)}</Td>
                    <Td className="text-ink-muted tabular-nums">{formatTime(s.scheduledAt)}</Td>
                    <Td><SessionStatusBadge status={s.status} /></Td>
                    <Td className="text-right"><Link href={`/counsellor/sessions/${s.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-forest-700 hover:underline">{s.status === "pending" ? "Review" : "Open"}<ChevronRight className="h-3.5 w-3.5" /></Link></Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
            <TablePagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </TableCard>
    </>
  );
}
