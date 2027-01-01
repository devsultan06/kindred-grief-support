import { CalendarCheck, CalendarPlus, LifeBuoy, LogIn, MessageCircleHeart, Settings2, UserPlus, UserCog } from "lucide-react";
import type { Activity, ActivityKind } from "@/types";
import { timeAgo } from "@/lib/utils/format";

const icons: Record<ActivityKind, typeof LogIn> = {
  registration: UserPlus,
  login: LogIn,
  session_requested: CalendarPlus,
  session_accepted: CalendarCheck,
  session_completed: CalendarCheck,
  ai_conversation: MessageCircleHeart,
  account_updated: UserCog,
  counsellor_updated: Settings2,
  safety_redirect: LifeBuoy,
};

export function ActivityFeed({ items, empty = "No activity yet." }: { items: Activity[]; empty?: string }) {
  if (!items.length) return <p className="text-sm text-ink-muted">{empty}</p>;
  return (
    <ol className="space-y-4">
      {items.map((a) => {
        const Icon = icons[a.kind];
        return (
          <li key={a.id} className="flex gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-canvas text-ink-soft ring-1 ring-line"><Icon className="h-3.5 w-3.5" /></span>
            <div className="min-w-0">
              <p className="text-sm leading-snug text-ink">{a.message}</p>
              <p className="mt-0.5 text-xs text-ink-muted">{timeAgo(a.createdAt)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
