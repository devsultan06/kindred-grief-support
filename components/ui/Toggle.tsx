"use client";

import { useId } from "react";
import { cn } from "@/lib/utils/cn";

/** Compact accessible switch (role="switch"). */
export function Switch({ checked, onChange, label, labelledBy, describedBy, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: string; labelledBy?: string; describedBy?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50", checked ? "bg-forest-700" : "bg-sand-dark")}
    >
      <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </button>
  );
}

/** A settings row: label + description on the left, switch on the right. */
export function SettingToggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-6 py-4">
      <div>
        <p id={`${id}-label`} className="text-sm font-medium text-ink">{label}</p>
        {description && <p id={`${id}-desc`} className="mt-0.5 text-sm text-ink-muted">{description}</p>}
      </div>
      <Switch checked={checked} onChange={onChange} labelledBy={`${id}-label`} describedBy={description ? `${id}-desc` : undefined} />
    </div>
  );
}
