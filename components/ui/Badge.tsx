import { cn } from "@/lib/utils/cn";
import type { Availability, SessionStatus } from "@/types";

type Tone = "neutral" | "sage" | "forest" | "clay" | "rose" | "outline";
const tones: Record<Tone, string> = {
  neutral: "bg-cream text-ink-soft",
  sage: "bg-sage-100 text-forest-700",
  forest: "bg-forest-700 text-white",
  clay: "bg-clay-100 text-clay-600",
  rose: "bg-rose-50 text-rose-600",
  outline: "border border-line text-ink-soft bg-white",
};

export function Badge({ tone = "neutral", className, children, dot }: { tone?: Tone; className?: string; children: React.ReactNode; dot?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-inter text-xs font-medium", tones[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden />}
      {children}
    </span>
  );
}

const statusTone: Record<SessionStatus, Tone> = { pending: "clay", active: "sage", completed: "neutral", declined: "rose" };
export function SessionStatusBadge({ status }: { status: SessionStatus }) {
  return <Badge tone={statusTone[status]} dot>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
}

const availabilityMeta: Record<Availability, { tone: Tone; label: string }> = {
  available: { tone: "sage", label: "Available" },
  limited: { tone: "clay", label: "Limited slots" },
  away: { tone: "neutral", label: "Away" },
};
export function AvailabilityBadge({ availability }: { availability: Availability }) {
  const meta = availabilityMeta[availability];
  return <Badge tone={meta.tone} dot>{meta.label}</Badge>;
}
