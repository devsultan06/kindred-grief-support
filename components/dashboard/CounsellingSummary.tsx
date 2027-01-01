"use client";

import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { SessionStatusBadge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { SESSION_TYPE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils/format";
import type { SessionWithPeople } from "@/services/counselling.service";

interface Props {
  sessions: SessionWithPeople[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}

export function CounsellingSummary({ sessions, isLoading, error, onRetry }: Props) {
  return (
    <section className="card min-w-0 p-6" aria-labelledby="counselling-summary">
      <div className="flex items-center justify-between">
        <h2 id="counselling-summary" className="font-medium text-ink">Your counselling</h2>
        <Link href="/dashboard/counselling" className="text-sm text-forest-700 hover:underline">View all</Link>
      </div>
      <div className="mt-5">
        {isLoading ? (
          <div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
        ) : error ? (
          <ErrorState message={error.message} onRetry={onRetry} />
        ) : !sessions?.length ? (
          <EmptyState icon={CalendarClock} title="No sessions yet" description="When you request a session with a counsellor, it will appear here." action={<ButtonLink href="/dashboard/counselling" size="sm">Find a counsellor</ButtonLink>} />
        ) : (
          <ul className="divide-y divide-line">
            {sessions.slice(0, 4).map((s) => (
              <li key={s.id}>
                <Link href={`/dashboard/counselling/${s.id}`} className="-mx-2 flex items-center gap-4 rounded-xl px-2 py-3.5 transition hover:bg-canvas">
                  <Avatar name={s.counsellor.name} src={s.counsellor.photo} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">{s.topic}</p>
                    <p className="truncate text-sm text-ink-muted">{s.counsellor.name} · {SESSION_TYPE_LABELS[s.type]} · {formatDate(s.scheduledAt)}</p>
                  </div>
                  <SessionStatusBadge status={s.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
