import { Phone } from "lucide-react";
import { EMERGENCY_GUIDANCE } from "@/lib/resources";

export function EmergencyPanel() {
  return (
    <section aria-labelledby="emergency-heading" className="rounded-2xl border border-rose-600/20 bg-rose-50 p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-rose-600"><Phone className="h-[18px] w-[18px]" /></span>
        <div>
          <h2 id="emergency-heading" className="font-medium text-ink">If you are in immediate danger</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">Kindred is not an emergency service. If you or someone else is at risk, contact emergency services straight away.</p>
          <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
            {[["Emergency", EMERGENCY_GUIDANCE.emergencyLine], ["Crisis helpline", EMERGENCY_GUIDANCE.crisisLine], ["Text support", EMERGENCY_GUIDANCE.textLine]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white px-3 py-2.5">
                <dt className="text-xs text-ink-muted">{k}</dt>
                <dd className="font-medium text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-ink-muted">Placeholder contacts for the prototype. Replace with verified local services before launch.</p>
        </div>
      </div>
    </section>
  );
}
