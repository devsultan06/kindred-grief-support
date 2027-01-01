"use client";

import Image from "next/image";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { HeartHandshake } from "lucide-react";
import { useAuth, useRequiredUser } from "@/components/providers/AuthProvider";
import { EmergencyPanel } from "@/components/dashboard/EmergencyPanel";
import { ButtonLink } from "@/components/ui/Button";
import { useCounsellors } from "@/lib/hooks/useCounsellors";
import { Avatar } from "@/components/ui/Avatar";
import { AvailabilityBadge } from "@/components/ui/Badge";
import { SUPPORT_RESOURCES } from "@/lib/resources";

function RedirectNotice() {
  const params = useSearchParams();
  const { permissions } = useAuth();
  if (params.get("from") !== "/dashboard/ai-companion" || permissions.canAccessAI) return null;
  return (
    <div className="mb-8 rounded-3xl border border-line bg-white p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-100 text-forest-700"><HeartHandshake className="h-5 w-5" /></span>
        <div>
          <h2 className="font-serif text-2xl text-forest-900">We&apos;d like to connect you with a person instead</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-soft">
            Because you told us you&apos;re grieving, the AI companion isn&apos;t part of your Kindred space. This isn&apos;t a judgement about how you&apos;re coping. We simply believe loss deserves a real person who can listen, understand, and respond with care. Our counsellors are here for exactly that.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ButtonLink href="/dashboard/counselling">Talk to a counsellor</ButtonLink>
            <ButtonLink href="/dashboard" variant="outline">Back to home</ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SafetyPage() {
  const user = useRequiredUser();
  const counsellors = useCounsellors();
  const griefCounsellors = (counsellors.data ?? []).filter((c) => c.expertise.some((e) => /grief|bereave|loss/i.test(e))).slice(0, 3);

  return (
    <>
      <Suspense><RedirectNotice /></Suspense>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <p className="eyebrow">Support & safety</p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-forest-900">Support that&apos;s here for you.</h1>
          <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-ink-muted">
            {user.classification === "bereaved" ? "Grief can feel different from one day to the next. Whatever today looks like, these are the ways Kindred can help." : "Resources for harder moments, and how to reach a person when you need one."}
          </p>
          <div className="mt-8"><EmergencyPanel /></div>
          <div className="mt-8 space-y-4">
            {SUPPORT_RESOURCES.map((r) => (
              <article key={r.title} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-100 text-forest-700"><r.icon className="h-5 w-5" aria-hidden /></span>
                <div>
                  <h3 className="font-medium text-ink">{r.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{r.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
        <aside className="space-y-5">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-sand">
            <Image src="/images/still-mug.jpg" alt="A warm mug on a table by the window" fill sizes="(min-width:1024px) 30vw, 90vw" className="object-cover" />
          </div>
          <section className="card p-6">
            <h2 className="font-medium text-ink">Counsellors experienced with grief</h2>
            <ul className="mt-4 space-y-4">
              {griefCounsellors.map((c) => (
                <li key={c.id} className="flex items-center gap-3">
                  <Avatar name={c.name} src={c.photo} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{c.name}</p>
                    <p className="truncate text-xs text-ink-muted">{c.title}</p>
                  </div>
                  <AvailabilityBadge availability={c.availability} />
                </li>
              ))}
            </ul>
            <ButtonLink href="/dashboard/counselling" className="mt-6 w-full">Request a session</ButtonLink>
          </section>
        </aside>
      </div>
    </>
  );
}
