"use client";

import type { Role } from "@/types";

export const DEMO_ACCOUNTS: { role: Role; label: string; email: string; password: string }[] = [
  { role: "user", label: "Non-bereaved member", email: "user@example.com", password: "User123!" },
  { role: "user", label: "Bereaved member", email: "bereaved@example.com", password: "Bereaved123!" },
  { role: "admin", label: "Administrator", email: "admin@example.com", password: "Admin123!" },
  { role: "counsellor", label: "Counsellor", email: "counsellor@example.com", password: "Counsellor123!" },
];

export function DemoAccounts({ role, onPick }: { role: Role; onPick: (email: string, password: string) => void }) {
  const accounts = DEMO_ACCOUNTS.filter((a) => a.role === role);
  return (
    <div className="mt-8 rounded-2xl border border-dashed border-sand-dark bg-cream/50 p-4">
      <p className="font-inter text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Demo accounts</p>
      <div className="mt-3 flex flex-col gap-2">
        {accounts.map((a) => (
          <button key={a.email} type="button" onClick={() => onPick(a.email, a.password)} className="flex items-center justify-between rounded-xl border border-line bg-white px-3.5 py-2.5 text-left text-sm transition hover:border-sage-300">
            <span className="font-medium text-ink">{a.label}</span>
            <span className="text-xs text-ink-muted">{a.email}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
