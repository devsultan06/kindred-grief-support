import Image from "next/image";
import type { Metadata } from "next";
import { ClosingCTA, SectionHeading } from "@/components/landing/Sections";

export const metadata: Metadata = { title: "About" };

const principles = [
  { title: "People before technology", body: "Technology should widen access to care, never replace the human connection that matters most during loss." },
  { title: "Safety without stigma", body: "Safeguards should feel supportive. Being guided towards a counsellor is an offer of care, not a judgement." },
  { title: "Respect for belief", body: "Faith and culture often shape how we grieve. Our counsellors make room for both, if and when you want them to." },
  { title: "Honesty about limits", body: "We are clear about what Kindred is and is not. No exaggerated promises, no pretending an AI is a therapist." },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-page grid items-end gap-12 pb-16 pt-16 md:grid-cols-2 md:pt-24">
        <div>
          <p className="eyebrow">About Kindred</p>
          <h1 className="display mt-5 text-5xl leading-[1.05] sm:text-6xl">We started with a simple question: <em className="italic text-sage-500">who is there at 2am?</em></h1>
        </div>
        <p className="text-lg leading-relaxed text-ink-soft">Kindred is a concept for an emotional support platform that pairs a gentle AI companion with qualified human counsellors, and draws a careful line around grief. This prototype demonstrates how that product could look and behave.</p>
      </section>
      <section className="container-page">
        <div className="relative aspect-[21/9] overflow-hidden rounded-[2.25rem] bg-sand">
          <Image src="/images/still-mug.jpg" alt="A steaming mug on a wooden table by a sunlit window" fill sizes="100vw" className="object-cover" />
        </div>
      </section>
      <section className="py-24">
        <div className="container-page">
          <SectionHeading eyebrow="Our principles" title="What guides the product." />
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2">
            {principles.map((p, i) => (
              <div key={p.title} className="bg-white p-8 lg:p-10">
                <span className="font-inter text-xs font-semibold text-sage-500">0{i + 1}</span>
                <h3 className="mt-3 text-xl font-medium text-ink">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <ClosingCTA />
    </>
  );
}
