"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, UsersRound } from "lucide-react";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { CounsellorCard } from "@/components/counselling/CounsellorCard";
import { SessionRequestModal } from "@/components/counselling/SessionRequestModal";
import { Avatar } from "@/components/ui/Avatar";
import { SessionStatusBadge } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { useCounsellors, useUserSessions } from "@/lib/hooks/useData";
import { cn } from "@/lib/utils/cn";
import { capitalise, timeAgo } from "@/lib/utils/format";
import type { Counsellor } from "@/types";

export default function CounsellingPage() {
  const user = useRequiredUser();
  const counsellors = useCounsellors();
  const sessions = useUserSessions(user);
  const [tab, setTab] = useState<"directory" | "conversations">("directory");
  const [query, setQuery] = useState("");
  const [focus, setFocus] = useState("All");
  const [selected, setSelected] = useState<Counsellor | null>(null);
  const bereaved = user.classification === "bereaved";

  const areas = useMemo(() => ["All", ...Array.from(new Set((counsellors.data ?? []).flatMap((c) => c.expertise))).slice(0, 7)], [counsellors.data]);
  const list = useMemo(() => {
    const q = query.toLowerCase();
    return (counsellors.data ?? [])
      .filter((c) => focus === "All" || c.expertise.includes(focus))
      .filter((c) => !q || [c.name, c.title, ...c.expertise, ...c.languages].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => (bereaved ? Number(b.expertise.some((e) => /grief|bereave/i.test(e))) - Number(a.expertise.some((e) => /grief|bereave/i.test(e))) : 0));
  }, [counsellors.data, query, focus, bereaved]);

  return (
    <>
      <PageHeader eyebrow="Human counselling" title={bereaved ? "Grief counselling" : "Find a counsellor"} description={bereaved ? "Counsellors experienced with bereavement are shown first. Take your time choosing someone who feels right." : "Browse qualified counsellors and request a chat, voice or video session."} />

      <div role="tablist" className="mb-6 inline-flex rounded-full border border-line bg-white p-1">
        {(["directory", "conversations"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("rounded-full px-4 py-2 text-sm transition", tab === t ? "bg-forest-700 text-white" : "text-ink-soft hover:text-ink")}>
            {t === "directory" ? "Directory" : `My conversations${sessions.data ? ` (${sessions.data.length})` : ""}`}
          </button>
        ))}
      </div>

      {tab === "directory" ? (
        <>
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <label htmlFor="counsellor-search" className="sr-only">Search counsellors</label>
              <input id="counsellor-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, focus or language" className="h-10 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm focus:border-forest-500 focus:outline-none focus:ring-4 focus:ring-sage-100" />
            </div>
            <div className="scrollbar-thin -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
              {areas.map((a) => (
                <button key={a} onClick={() => setFocus(a)} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-sm transition", focus === a ? "bg-sage-100 text-forest-800" : "text-ink-soft hover:bg-white")}>{a}</button>
              ))}
            </div>
          </div>
          {counsellors.isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[420px]" />)}</div>
          ) : list.length === 0 ? (
            <EmptyState icon={Search} title="No counsellors match" description="Try a different search or focus area." />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((c) => <CounsellorCard key={c.id} counsellor={c} onRequest={setSelected} />)}</div>
          )}
          <p className="mt-6 text-xs text-ink-muted">Availability is simulated for this prototype and does not reflect real counsellor schedules.</p>
        </>
      ) : sessions.isLoading ? (
        <div className="space-y-3"><Skeleton className="h-20" /><Skeleton className="h-20" /></div>
      ) : !sessions.data?.length ? (
        <EmptyState icon={UsersRound} title="No conversations yet" description="Request a session from the directory and your conversation will appear here." />
      ) : (
        <ul className="card divide-y divide-line">
          {sessions.data.map((s) => (
            <li key={s.id}>
              <Link href={`/dashboard/counselling/${s.id}`} className="flex items-center gap-4 p-5 transition hover:bg-canvas">
                <Avatar name={s.counsellor.name} src={s.counsellor.photo} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><p className="font-medium text-ink">{s.counsellor.name}</p><SessionStatusBadge status={s.status} /></div>
                  <p className="truncate text-sm text-ink-soft">{s.topic} · {capitalise(s.type)}</p>
                  {s.lastMessage && <p className="mt-0.5 truncate text-sm text-ink-muted">{s.lastMessage.body}</p>}
                </div>
                {s.lastMessage && <span className="hidden shrink-0 text-xs text-ink-muted sm:block">{timeAgo(s.lastMessage.createdAt)}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <SessionRequestModal counsellor={selected} onClose={() => setSelected(null)} />
    </>
  );
}
