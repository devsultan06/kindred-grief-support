"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, CalendarClock, HeartHandshake, LifeBuoy, MessageCircleHeart, UsersRound } from "lucide-react";
import { useAuth, useRequiredUser } from "@/components/providers/AuthProvider";
import { ServiceCard } from "@/components/dashboard/ServiceCard";
import { Avatar } from "@/components/ui/Avatar";
import { SessionStatusBadge } from "@/components/ui/Badge";
import { Alert, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { ButtonLink } from "@/components/ui/Button";
import { useUserSessions } from "@/lib/hooks/useData";
import { SUPPORT_RESOURCES } from "@/lib/resources";
import { capitalise, classificationLabel, firstName, formatDate, formatDateTime, timeAgo } from "@/lib/utils/format";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function WelcomeNotice() {
  const params = useSearchParams();
  if (!params.get("welcome")) return null;
  return <Alert tone="success" className="mb-6">Your account has been created. Welcome to Kindred.</Alert>;
}

export default function DashboardPage() {
  const user = useRequiredUser();
  const { permissions } = useAuth();
  const sessions = useUserSessions(user);
  const bereaved = user.classification === "bereaved";
  const upcoming = sessions.data?.find((s) => s.status === "active" || s.status === "pending");

  return (
    <>
      <Suspense><WelcomeNotice /></Suspense>
      <section className="mb-10">
        <p className="eyebrow">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight text-forest-900 sm:text-5xl">{greeting()}, {firstName(user.fullName)}.</h1>
        <p className="mt-3 max-w-xl text-[17px] text-ink-muted">
          {bereaved ? "We're sorry for your loss. Your space is set up for human support, whenever you're ready." : "How are you feeling today? Pick whatever kind of support suits the moment."}
        </p>
      </section>

      <section aria-label="Your services" className={`grid gap-4 ${permissions.canAccessAI ? "md:grid-cols-2" : "md:grid-cols-[1.3fr_1fr]"}`}>
        {permissions.canAccessAI && (
          <ServiceCard href="/dashboard/ai-companion" icon={MessageCircleHeart} title="Talk with the AI companion" body="A gentle space to reflect on your day, untangle a worry, or simply be heard." meta="Available any time · Not a therapist" tone="dark" />
        )}
        <ServiceCard href="/dashboard/counselling" icon={bereaved ? HeartHandshake : UsersRound} title={bereaved ? "Speak with a grief counsellor" : "Book human counselling"} body={bereaved ? "Connect with counsellors experienced in bereavement, at a pace that feels right." : "Request a chat, voice or video session with a qualified counsellor."} meta="Human support" tone={permissions.canAccessAI ? "light" : "dark"} />
        {bereaved && (
          <ServiceCard href="/dashboard/safety" icon={LifeBuoy} title="Support & resources" body="Gentle guidance for difficult days, and where to turn if you need urgent help." meta="Always available" />
        )}
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-ink">Your counselling</h2>
            <Link href="/dashboard/counselling" className="text-sm text-forest-700 hover:underline">View all</Link>
          </div>
          <div className="mt-5">
            {sessions.isLoading ? (
              <div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
            ) : !sessions.data?.length ? (
              <EmptyState icon={CalendarClock} title="No sessions yet" description="When you request a session with a counsellor, it will appear here." action={<ButtonLink href="/dashboard/counselling" size="sm">Find a counsellor</ButtonLink>} />
            ) : (
              <ul className="divide-y divide-line">
                {sessions.data.slice(0, 4).map((s) => (
                  <li key={s.id}>
                    <Link href={`/dashboard/counselling/${s.id}`} className="-mx-2 flex items-center gap-4 rounded-xl px-2 py-3.5 transition hover:bg-canvas">
                      <Avatar name={s.counsellor.name} src={s.counsellor.photo} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-ink">{s.topic}</p>
                        <p className="truncate text-sm text-ink-muted">{s.counsellor.name} · {capitalise(s.type)} · {formatDate(s.scheduledAt)}</p>
                      </div>
                      <SessionStatusBadge status={s.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <div className="space-y-6">
          {upcoming && (
            <section className="rounded-2xl bg-sage-100 p-6">
              <p className="eyebrow">Next up</p>
              <p className="mt-3 font-serif text-2xl text-forest-900">{upcoming.counsellor.name}</p>
              <p className="mt-1 text-sm text-ink-soft">{upcoming.topic}</p>
              <p className="mt-1 text-sm text-ink-muted">{formatDateTime(upcoming.scheduledAt)}</p>
              <ButtonLink href={`/dashboard/counselling/${upcoming.id}`} size="sm" className="mt-5">Open conversation <ArrowRight className="h-4 w-4" /></ButtonLink>
            </section>
          )}
          <section className="card p-6">
            <h2 className="font-medium text-ink">Your profile</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Membership", classificationLabel(user.classification)],
                ["Username", `@${user.username}`],
                ["Member since", formatDate(user.createdAt)],
                ["Last activity", sessions.data?.[0]?.lastMessage ? timeAgo(sessions.data[0].lastMessage.createdAt) : "Today"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-ink-muted">{k}</dt><dd className="text-right font-medium text-ink">{v}</dd></div>
              ))}
            </dl>
            <Link href="/dashboard/profile" className="mt-5 inline-block text-sm text-forest-700 hover:underline">Edit profile</Link>
          </section>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-medium text-ink">{bereaved ? "For the days ahead" : "Helpful reading"}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {SUPPORT_RESOURCES.map((r) => (
            <article key={r.title} className="rounded-2xl border border-line bg-canvas p-5">
              <h3 className="font-serif text-lg text-forest-900">{r.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{r.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
