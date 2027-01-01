import { AlertCircle, CheckCircle2, CloudOff, Info } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const alertTones = {
  error: { cls: "bg-rose-50 text-rose-600 border-rose-600/15", Icon: AlertCircle },
  success: { cls: "bg-sage-50 text-forest-700 border-sage-200", Icon: CheckCircle2 },
  info: { cls: "bg-cream text-ink-soft border-line", Icon: Info },
};

export function Alert({ tone = "info", children, className }: { tone?: keyof typeof alertTones; children: React.ReactNode; className?: string }) {
  const { cls, Icon } = alertTones[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm", cls, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-sand-dark bg-canvas px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-100 text-forest-700"><Icon className="h-5 w-5" /></span>
      <h3 className="mt-4 font-medium text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-sand/60", className)} />;
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="font-serif text-3xl tracking-tight text-forest-900 sm:text-[2.1rem]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-[15px] text-ink-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </div>
  );
}

/** Consistent failure state for queries, with an optional retry. */
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState
      icon={CloudOff}
      title="Something went wrong"
      description={message}
      action={onRetry && <button type="button" onClick={onRetry} className="text-sm font-medium text-forest-700 underline underline-offset-4">Try again</button>}
    />
  );
}
