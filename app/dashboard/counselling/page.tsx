"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, UsersRound } from "lucide-react";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { CounsellorCard } from "@/components/counselling/CounsellorCard";
import { SessionRequestModal } from "@/components/counselling/SessionRequestModal";
import { Avatar } from "@/components/ui/Avatar";
import { SessionStatusBadge } from "@/components/ui/Badge";
import { EmptyState, ErrorState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { SearchInput } from "@/components/ui/Filters";
import { useCounsellors } from "@/lib/hooks/useCounsellors";
import { useUserSessions } from "@/lib/hooks/useSessions";
import { SESSION_TYPE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils/cn";
import { timeAgo } from "@/lib/utils/format";
import type { Counsellor } from "@/types";

type Tab = "directory" | "conversations";
const GRIEF_FOCUS = /grief|bereave|loss/i;
const isGriefSpecialist = (c: Counsellor) => c.expertise.some((e) => GRIEF_FOCUS.test(e));

export default function CounsellingPage() {
  const user = useRequiredUser();
  const counsellors = useCounsellors();
  const sessions = useUserSessions(user.id);
  const [tab, setTab] = useState<Tab>("directory");
  const [query, setQuery] = useState("");
  const [focus, setFocus] = useState("All");
  const [selected, setSelected] = useState<Counsellor | null>(null);
  const bereaved = user.classification === "bereaved";

  const focusAreas = useMemo(() => ["All", ...new Set((counsellors.data ?? []).flatMap((c) => c.expertise))].slice(0, 8), [counsellors.data]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (counsellors.data ?? [])
      .filter((c) => focus === "All" || c.expertise.includes(focus))
      .filter((c) => !q || [c.name, c.title, ...c.expertise, ...c.languages].some((v) => v.toLowerCase().includes(q)));
    // Bereaved members see grief specialists first.
    return bereaved ? [...list].sort((a, b) => Number(isGriefSpecialist(b)) - Number(isGriefSpecialist(a))) : list;
  }, [counsellors.data, query, focus, bereaved]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "directory", label: "Directory" },
    { id: "conversations", label: `My conversations${sessions.data ? ` (${sessions.data.length})` : ""}` },
  ];

  return (
    <>
      <PageHeader eyebrow="Human counselling" title={bereaved ? "Grief counselling" : "Find a counsellor"} description={bereaved ? "Counsellors experienced with bereavement are shown first. Take your time choosing someone who feels right." : "Browse counsellors and request a chat, voice or video session."} />

      <div role="tablist" aria-label="Counselling views" className="mb-6 inline-flex rounded-full border border-line bg-white p-1">
        {tabs.map((t) => (
          <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} onClick={() => setTab(t.id)} className={cn("rounded-full px-4 py-2 text-sm transition", tab === t.id ? "bg-forest-700 text-white" : "text-ink-soft hover:text-ink")}>
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="panel-directory" aria-labelledby="tab-directory" hidden={tab !== "directory"}>
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput id="counsellor-search" value={query} onChange={setQuery} placeholder="Search name, focus or language" />
          <div className="scrollbar-thin relative -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter by focus area">
            {focusAreas.map((a) => (
              <button key={a} type="button" aria-pressed={focus === a} onClick={() => setFocus(a)} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm transition", focus === a ? "bg-sage-100 text-forest-800" : "text-ink-soft hover:bg-white")}>{a}</button>
            ))}
          </div>
        </div>
        {counsellors.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[420px]" />)}</div>
        ) : counsellors.isError ? (
          <ErrorState message={counsellors.error.message} onRetry={() => counsellors.refetch()} />
        ) : visible.length === 0 ? (
          <EmptyState icon={Search} title="No counsellors match" description="Try a different search or focus area." />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{visible.map((c) => <CounsellorCard key={c.id} counsellor={c} onRequest={setSelected} />)}</div>
        )}
        <p className="mt-6 text-xs text-ink-muted">Availability is simulated for this prototype and does not reflect real counsellor schedules.</p>
      </div>

      <div role="tabpanel" id="panel-conversations" aria-labelledby="tab-conversations" hidden={tab !== "conversations"}>
        {sessions.isLoading ? (
          <div className="space-y-3"><Skeleton className="h-20" /><Skeleton className="h-20" /></div>
        ) : sessions.isError ? (
          <ErrorState message={sessions.error.message} onRetry={() => sessions.refetch()} />
        ) : !sessions.data?.length ? (
          <EmptyState icon={UsersRound} title="No conversations yet" description="Request a session from the directory and your conversation will appear here." />
        ) : (
          <ul className="card divide-y divide-line">
            {sessions.data.map((s) => (
              <li key={s.id}>
                <Link href={`/dashboard/counselling/${s.id}`} className="flex items-center gap-4 p-5 transition hover:bg-canvas">
                  <Avatar name={s.counsellor.name} src={s.counsellor.photo || undefined} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><p className="font-medium text-ink">{s.counsellor.name}</p><SessionStatusBadge status={s.status} /></div>
                    <p className="truncate text-sm text-ink-soft">{s.topic} · {SESSION_TYPE_LABELS[s.type]}</p>
                    {s.lastMessage && <p className="mt-0.5 truncate text-sm text-ink-muted">{s.lastMessage.body}</p>}
                  </div>
                  {s.lastMessage && <span className="hidden shrink-0 text-xs text-ink-muted sm:block">{timeAgo(s.lastMessage.createdAt)}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <SessionRequestModal counsellor={selected} onClose={() => setSelected(null)} />
    </>
  );
}
