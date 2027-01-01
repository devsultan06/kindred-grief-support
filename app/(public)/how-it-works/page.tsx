import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { ClosingCTA, HowItWorksSection, SectionHeading } from "@/components/landing/Sections";

export const metadata: Metadata = { title: "How it works" };

const matrix = [
  { feature: "AI companion conversations", nonBereaved: true, bereaved: false },
  { feature: "Human counselling sessions", nonBereaved: true, bereaved: true },
  { feature: "Conversation history", nonBereaved: true, bereaved: true },
  { feature: "Support & crisis resources", nonBereaved: true, bereaved: true },
  { feature: "Profile management", nonBereaved: true, bereaved: true },
];

function Cell({ on }: { on: boolean }) {
  return on ? (
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-sage-100 text-forest-700"><Check className="h-4 w-4" aria-label="Included" /></span>
  ) : (
    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-cream text-ink-muted"><Minus className="h-4 w-4" aria-label="Not included" /></span>
  );
}

export default function HowItWorksPage() {
  return (
    <>
      <section className="container-page pb-16 pt-16 md:pt-24">
        <p className="eyebrow">How it works</p>
        <h1 className="display mt-5 max-w-3xl text-5xl leading-[1.05] sm:text-6xl">Support shaped around your circumstances.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">When you register, you tell us whether you are currently bereaved. That single answer decides which services you see, and the rule is enforced everywhere in the platform.</p>
      </section>
      <HowItWorksSection />
      <section className="py-24">
        <div className="container-page">
          <SectionHeading eyebrow="Access by membership" title="What each member can use." description="This policy is a product decision for the prototype. It is not a clinically validated safety system." />
          <div className="relative mt-12 overflow-x-auto rounded-3xl border border-line bg-white">
            <table className="w-full min-w-[520px] text-left">
              <thead>
                <tr className="border-b border-line text-sm text-ink-muted">
                  <th className="px-6 py-4 font-medium">Service</th>
                  <th className="px-6 py-4 text-center font-medium">Non-bereaved</th>
                  <th className="px-6 py-4 text-center font-medium">Bereaved</th>
                </tr>
              </thead>
              <tbody>
                {matrix.map((r) => (
                  <tr key={r.feature} className="border-b border-line last:border-0">
                    <td className="px-6 py-4 text-ink">{r.feature}</td>
                    <td className="px-6 py-4 text-center"><Cell on={r.nonBereaved} /></td>
                    <td className="px-6 py-4 text-center"><Cell on={r.bereaved} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <ClosingCTA />
    </>
  );
}
