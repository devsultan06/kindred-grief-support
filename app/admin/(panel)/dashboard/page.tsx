"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ActivityFeed } from "@/components/admin/ActivityFeed";
import { RegistrationsChart, SessionStatusChart } from "@/components/admin/Charts";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PageHeader, Skeleton } from "@/components/ui/Feedback";
import { queryKeys } from "@/lib/query/keys";
import { classificationLabel, timeAgo } from "@/lib/utils/format";
import { analyticsService } from "@/services/analytics.service";

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: queryKeys.admin.overview, queryFn: analyticsService.overview });

  if (isLoading || !data) {
    return (
      <>
        <PageHeader eyebrow="Administration" title="Platform overview" />
        <div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>
        <Skeleton className="mt-6 h-80" />
      </>
    );
  }

  const t = data.totals;
  const bereavedShare = t.users ? Math.round((t.bereaved / t.users) * 100) : 0;

  return (
    <>
      <PageHeader eyebrow="Administration" title="Platform overview" description="A snapshot of members, counsellors and sessions across Kindred (mock data)." />

      <section className="card grid divide-y divide-line sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
        <div className="p-6">
          <p className="text-sm text-ink-muted">Registered members</p>
          <p className="mt-2 font-serif text-4xl text-forest-900">{t.users}</p>
          <div className="mt-4 flex h-1.5 overflow-hidden rounded-full bg-sage-200" aria-hidden><div className="bg-forest-600" style={{ width: `${100 - bereavedShare}%` }} /></div>
          <p className="mt-2 text-xs text-ink-muted">{t.nonBereaved} non-bereaved · {t.bereaved} bereaved</p>
        </div>
        <div className="p-6">
          <p className="text-sm text-ink-muted">Bereaved members</p>
          <p className="mt-2 font-serif text-4xl text-forest-900">{t.bereaved}</p>
          <p className="mt-2 text-xs text-ink-muted">{bereavedShare}% of members · human support only</p>
        </div>
        <div className="p-6">
          <p className="text-sm text-ink-muted">Active counsellors</p>
          <p className="mt-2 font-serif text-4xl text-forest-900">{t.counsellors}</p>
          <p className="mt-2 text-xs text-ink-muted"><Link href="/admin/counsellors" className="hover:underline">Manage directory →</Link></p>
        </div>
        <div className="p-6">
          <p className="text-sm text-ink-muted">Counselling sessions</p>
          <p className="mt-2 font-serif text-4xl text-forest-900">{t.sessions}</p>
          <p className="mt-2 text-xs text-ink-muted">{t.activeSessions} active · {t.pending} awaiting confirmation</p>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-medium text-ink">New registrations · last 6 months</h2>
            <div className="flex gap-4 text-xs text-ink-muted">
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-forest-600" />Non-bereaved</span>
              <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sage-300" />Bereaved</span>
            </div>
          </div>
          <div className="mt-6"><RegistrationsChart data={data.registrationsByMonth} /></div>
        </section>
        <section className="card p-6">
          <h2 className="font-medium text-ink">Sessions by status</h2>
          <div className="mt-6"><SessionStatusChart data={data.sessionsByStatus} /></div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between"><h2 className="font-medium text-ink">Recent registrations</h2><Link href="/admin/users" className="text-sm text-forest-700 hover:underline">All users</Link></div>
          <ul className="mt-4 divide-y divide-line">
            {data.recentRegistrations.map((u) => (
              <li key={u.id}>
                <Link href={`/admin/users/${u.id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-canvas">
                  <Avatar name={u.fullName} size="sm" />
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{u.fullName}</p><p className="truncate text-xs text-ink-muted">{u.email}</p></div>
                  <Badge tone={u.classification === "bereaved" ? "clay" : "sage"}>{classificationLabel(u.classification)}</Badge>
                  <span className="hidden w-16 text-right text-xs text-ink-muted sm:block">{timeAgo(u.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="font-medium text-ink">Recent platform activity</h2>
          <div className="mt-5"><ActivityFeed items={data.recentActivity} /></div>
        </section>
      </div>
    </>
  );
}
