import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Lock, MessageCircleHeart, BookHeart, UserRoundCheck, LifeBuoy, EyeOff } from "lucide-react";
import { seedCounsellors } from "@/data/counsellors";
import { AvailabilityBadge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";

export function SectionHeading({ eyebrow, title, description, align = "left" }: { eyebrow: string; title: React.ReactNode; description?: string; align?: "left" | "center" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="display mt-4 text-4xl leading-tight sm:text-[2.9rem]">{title}</h2>
      {description && <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">{description}</p>}
    </div>
  );
}

const steps = [
  { n: "01", title: "Create a private account", body: "Tell us a little about yourself, including whether you are currently grieving. This shapes the support we offer." },
  { n: "02", title: "We tailor your space", body: "Your dashboard shows only the services suited to you. Bereaved members are connected directly with human counsellors." },
  { n: "03", title: "Talk, at your own pace", body: "Chat with the AI companion for everyday reflection, or request a session with a counsellor whenever you're ready." },
];

export function HowItWorksSection() {
  return (
    <section className="border-y border-line bg-white py-24">
      <div className="container-page">
        <SectionHeading eyebrow="How it works" title={<>Three simple steps, <em className="italic text-sage-500">no pressure.</em></>} />
        <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="bg-white p-8 lg:p-10">
              <span className="font-serif text-5xl text-sage-300">{s.n}</span>
              <h3 className="mt-6 text-lg font-medium text-ink">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const features = [
  { Icon: MessageCircleHeart, title: "An AI companion for everyday moments", body: "A calm, reflective conversation partner for stress, low days and busy minds. Supportive, never a substitute for professional care.", note: "For non-bereaved members" },
  { Icon: UserRoundCheck, title: "Qualified human counsellors", body: "Browse counsellors by expertise, language and availability, then request a chat, voice or video session.", note: "For every member" },
  { Icon: HeartHandshake, title: "Grief support led by people", body: "When you are grieving, Kindred routes you to human support only. Loss deserves a person who can truly sit with you.", note: "For bereaved members" },
  { Icon: BookHeart, title: "Faith and culture aware", body: "Counsellors who understand Christian and Muslim traditions, so your beliefs can be part of the conversation if you wish.", note: "Optional, always" },
];

export function FeaturesSection() {
  return (
    <section className="py-24">
      <div className="container-page grid grid-cols-1 gap-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading eyebrow="What Kindred offers" title="Support that adapts to where you are." description="Different moments ask for different kinds of care. Kindred gives each member the right mix, and is careful about which tools are appropriate." />
          <div className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-3xl lg:block">
            <Image src="/images/companion-reading.jpg" alt="A man relaxing by a window with a book and a cup of tea" fill sizes="40vw" className="object-cover" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {features.map(({ Icon, title, body, note }) => (
            <article key={title} className="card flex flex-col p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage-100 text-forest-700"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-6 text-lg font-medium leading-snug text-ink">{title}</h3>
              <p className="mt-2 flex-1 leading-relaxed text-ink-muted">{body}</p>
              <p className="mt-6 font-inter text-xs font-medium text-sage-500">{note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CounsellingSection() {
  return (
    <section id="counselling" className="scroll-mt-20 bg-forest-800 py-24 text-white">
      <div className="container-page">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="font-inter text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-300">Human counselling</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-[2.9rem]">Real people, ready to listen.</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-sage-100/80">Every counsellor profile shows their experience, focus areas and languages, so you can choose someone who feels right.</p>
          </div>
          <ButtonLink href="/register" variant="light">Find a counsellor <ArrowRight className="h-4 w-4" /></ButtonLink>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {seedCounsellors.slice(0, 3).map((c) => (
            <article key={c.id} className="overflow-hidden rounded-3xl bg-forest-700/60 ring-1 ring-white/10">
              <div className="relative aspect-[5/4]">
                <Image src={c.photo} alt={`Portrait of ${c.name}`} fill sizes="(min-width:1024px) 30vw, 90vw" className="object-cover object-top" />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-medium">{c.name}</h3>
                  <AvailabilityBadge availability={c.availability} />
                </div>
                <p className="mt-0.5 text-sm text-sage-200">{c.title} · {c.yearsExperience} yrs</p>
                <p className="mt-4 text-sm text-sage-100/80">{c.expertise.join(" · ")}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-xs text-sage-200/70">Counsellor profiles and availability shown here are illustrative for this prototype.</p>
      </div>
    </section>
  );
}

const safety = [
  { Icon: Lock, title: "Private by default", body: "Your conversations are visible only to you and, for counselling, your chosen counsellor." },
  { Icon: LifeBuoy, title: "Human-first for grief", body: "Bereaved members are never routed to the AI companion. The restriction is enforced across the whole platform, not just hidden." },
  { Icon: EyeOff, title: "Honest about limits", body: "The AI companion is clearly labelled, and Kindred is not an emergency service. Crisis guidance is always one tap away." },
];

export function SafetySection() {
  return (
    <section id="safety" className="scroll-mt-20 py-24">
      <div className="container-page grid items-center gap-14 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-[2.25rem] bg-sand">
          <Image src="/images/still-flowers.jpg" alt="White flowers in a vase on a wooden table" fill sizes="(min-width:768px) 45vw, 90vw" className="object-cover" />
        </div>
        <div>
          <SectionHeading eyebrow="Privacy & safety" title="Care built into every decision." />
          <ul className="mt-10 space-y-7">
            {safety.map(({ Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-forest-700"><Icon className="h-[18px] w-[18px]" /></span>
                <div>
                  <h3 className="font-medium text-ink">{title}</h3>
                  <p className="mt-1 leading-relaxed text-ink-muted">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function ClosingCTA() {
  return (
    <section className="pb-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-sage-100 px-8 py-16 text-center sm:px-16">
          <h2 className="display mx-auto max-w-2xl text-4xl leading-tight sm:text-5xl">Whenever you&apos;re ready, we&apos;re here.</h2>
          <p className="mx-auto mt-4 max-w-lg text-ink-soft">Create an account in a couple of minutes. You can explore at your own pace.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/register" size="lg">Create your account</ButtonLink>
            <ButtonLink href="/login" variant="outline" size="lg">I already have one</ButtonLink>
          </div>
          <p className="mt-8 text-sm text-ink-muted">Are you a counsellor? <Link href="/counsellor/login" className="text-forest-700 underline underline-offset-4">Visit the counsellor portal</Link></p>
        </div>
      </div>
    </section>
  );
}
