import Image from "next/image";
import { Languages } from "lucide-react";
import { AvailabilityBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { initials } from "@/lib/utils/format";
import type { Counsellor } from "@/types";

export function CounsellorCard({ counsellor, onRequest }: { counsellor: Counsellor; onRequest: (c: Counsellor) => void }) {
  return (
    <article className="card flex flex-col overflow-hidden">
      <div className="relative aspect-[16/11] bg-sage-100">
        {counsellor.photo ? (
          <Image src={counsellor.photo} alt={`Portrait of ${counsellor.name}`} fill sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw" className="object-cover object-top" />
        ) : (
          <span className="flex h-full items-center justify-center font-serif text-5xl text-forest-700">{initials(counsellor.name)}</span>
        )}
        <div className="absolute left-3 top-3"><AvailabilityBadge availability={counsellor.availability} /></div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-xl text-forest-900">{counsellor.name}</h3>
        <p className="text-sm text-ink-muted">{counsellor.title} · {counsellor.yearsExperience} years</p>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-soft">{counsellor.bio}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {counsellor.expertise.map((e) => <span key={e} className="rounded-full bg-canvas px-2.5 py-1 text-xs text-ink-soft ring-1 ring-line">{e}</span>)}
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-xs text-ink-muted"><Languages className="h-3.5 w-3.5" />{counsellor.languages.join(", ")}</p>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <span className="text-xs text-ink-muted">Next: <span className="font-medium text-ink">{counsellor.nextSlot}</span></span>
          <Button size="sm" onClick={() => onRequest(counsellor)} disabled={counsellor.availability === "away"}>{counsellor.availability === "away" ? "Unavailable" : "Request session"}</Button>
        </div>
      </div>
    </article>
  );
}
