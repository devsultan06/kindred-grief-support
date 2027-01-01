import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { SessionStatusBadge } from "@/components/ui/Badge";
import { capitalise, classificationLabel, formatDateTime } from "@/lib/utils/format";
import type { SessionWithPeople } from "@/services/counselling.service";

/** Shows only what a counsellor needs: first name context, age band, membership type, topic. */
export function SessionRow({ session }: { session: SessionWithPeople }) {
  return (
    <Link href={`/counsellor/sessions/${session.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-canvas">
      <Avatar name={session.userName} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium text-ink">{session.userName}</p>
          <span className="text-xs text-ink-muted">{classificationLabel(session.userClassification)} · {session.userAge ?? "—"} yrs</span>
        </div>
        <p className="truncate text-sm text-ink-muted">{session.topic} · {capitalise(session.type)}</p>
      </div>
      <div className="hidden text-right text-xs text-ink-muted sm:block">{formatDateTime(session.scheduledAt)}</div>
      <SessionStatusBadge status={session.status} />
    </Link>
  );
}
