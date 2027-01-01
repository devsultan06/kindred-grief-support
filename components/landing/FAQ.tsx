"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { SectionHeading } from "./Sections";

const faqs = [
  { q: "Is Kindred a replacement for therapy or medical care?", a: "No. Kindred offers emotional support and access to counsellors, but it is not a medical service and does not provide diagnosis or emergency care. If you are in danger, please contact local emergency services." },
  { q: "Why can't bereaved members use the AI companion?", a: "Grief is deeply personal and can be complex. We believe people who are grieving deserve human support, so Kindred connects bereaved members directly with trained counsellors instead of an automated companion." },
  { q: "Who can see my conversations?", a: "AI companion conversations are visible only to you. Counselling conversations are shared only between you and your counsellor. Administrators manage accounts but do not read message content." },
  { q: "How do I choose a counsellor?", a: "Browse profiles by expertise, languages and availability, then send a session request with a short note. The counsellor confirms the session and you can start chatting." },
  { q: "Can I change my classification later?", a: "Your classification shapes the support we offer, so changes go through our support team rather than a settings toggle. This helps keep the safeguards meaningful." },
];

export function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="scroll-mt-20 border-t border-line bg-white py-24">
      <div className="container-page grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading eyebrow="FAQ" title="Questions people often ask." />
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <button className="flex w-full items-center justify-between gap-6 py-5 text-left" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}>
                  <span className="text-[17px] font-medium text-ink">{f.q}</span>
                  <Plus className={cn("h-5 w-5 shrink-0 text-sage-500 transition-transform", isOpen && "rotate-45")} />
                </button>
                <div className={cn("grid transition-all duration-300", isOpen ? "grid-rows-[1fr] pb-5" : "grid-rows-[0fr]")}>
                  <p className="overflow-hidden leading-relaxed text-ink-muted">{f.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
