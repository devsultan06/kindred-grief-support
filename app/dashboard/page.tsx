"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, HeartHandshake, LifeBuoy, MessageCircleHeart, UsersRound } from "lucide-react";
import { useAuth, useRequiredUser } from "@/components/providers/AuthProvider";
import { CounsellingSummary } from "@/components/dashboard/CounsellingSummary";
import { ResourceList } from "@/components/dashboard/ResourceList";
import { ServiceCard } from "@/components/dashboard/ServiceCard";
import { ButtonLink } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Feedback";
import { useUserSessions } from "@/lib/hooks/useSessions";
import { classificationLabel, firstName, formatDate, formatDateTime } from "@/lib/utils/format";

function greeting(hour: number) {
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

function WelcomeNotice() {
  const params = useSearchParams();
  return params.get("welcome") ? <Alert tone="success" className="mb-6">Your account has been created. Welcome to Kindred.</Alert> : null;
}

export default function DashboardPage() {
  const user = useRequiredUser();
  const { permissions } = useAuth();
  const sessions = useUserSessions(user.id);
  const bereaved = user.classification === "bereaved";
  const upcoming = sessions.data?.find((s) => s.status === "active" || s.status === "pending");
  const now = new Date();

  return (
    <>
      <Suspense><WelcomeNotice /></Suspense>
      <header className="mb-10">
        <p className="eyebrow">{now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight text-forest-900 sm:text-5xl">{greeting(now.getHours())}, {firstName(user.fullName)}.</h1>
        <p className="mt-3 max-w-xl text-[17px] text-ink-muted">
          {bereaved ? "We're sorry for your loss. Your space is set up for human support, whenever you're ready." : "How are you feeling today? Pick whatever kind of support suits the moment."}
        </p>
      </header>

      <section aria-label="Your services" className={`grid gap-4 ${permissions.canAccessAI ? "md:grid-cols-2" : "md:grid-cols-[1.3fr_1fr]"}`}>
        {permissions.canAccessAI && (
          <ServiceCard href="/dashboard/ai-companion" icon={MessageCircleHeart} title="Talk with the AI companion" body="A gentle space to reflect on your day, untangle a worry, or simply be heard." meta="Available any time · Simulated, not a therapist" tone="dark" />
        )}
        <ServiceCard
          href="/dashboard/counselling"
          icon={bereaved ? HeartHandshake : UsersRound}
          title={bereaved ? "Speak with a grief counsellor" : "Book human counselling"}
          body={bereaved ? "Connect with counsellors experienced in bereavement, at a pace that feels right." : "Request a chat, voice or video session with a counsellor."}
          meta="Human support"
          tone={permissions.canAccessAI ? "light" : "dark"}
        />
        {!permissions.canAccessAI && (
          <ServiceCard href="/dashboard/safety" icon={LifeBuoy} title="Support & resources" body="Gentle guidance for difficult days, and where to turn if you need urgent help." meta="Always available" />
        )}
      </section>

      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <CounsellingSummary sessions={sessions.data} isLoading={sessions.isLoading} error={sessions.error} onRetry={() => sessions.refetch()} />
        <div className="space-y-6">
          {upcoming && (
            <section className="rounded-2xl bg-sage-100 p-6" aria-labelledby="next-up">
              <p id="next-up" className="eyebrow">Next up</p>
              <p className="mt-3 font-serif text-2xl text-forest-900">{upcoming.counsellor.name}</p>
              <p className="mt-1 text-sm text-ink-soft">{upcoming.topic}</p>
              <p className="mt-1 text-sm text-ink-muted">{formatDateTime(upcoming.scheduledAt)}</p>
              <ButtonLink href={`/dashboard/counselling/${upcoming.id}`} size="sm" className="mt-5">Open conversation <ArrowRight className="h-4 w-4" /></ButtonLink>
            </section>
          )}
          <section className="card p-6" aria-labelledby="profile-summary">
            <h2 id="profile-summary" className="font-medium text-ink">Your profile</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Membership", classificationLabel(user.classification)],
                ["Username", `@${user.username}`],
                ["Member since", formatDate(user.createdAt)],
                ["Counselling sessions", String(sessions.data?.length ?? "—")],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-ink-muted">{k}</dt><dd className="text-right font-medium text-ink">{v}</dd></div>
              ))}
            </dl>
            <Link href="/dashboard/profile" className="mt-5 inline-block text-sm text-forest-700 hover:underline">Edit profile</Link>
          </section>
        </div>
      </div>

      <div className="mt-10"><ResourceList title={bereaved ? "For the days ahead" : "Helpful reading"} /></div>
    </>
  );
}
