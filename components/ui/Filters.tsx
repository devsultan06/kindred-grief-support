"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function SearchInput({ id, value, onChange, placeholder, className }: { id: string; value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <div className={cn("relative w-full sm:w-72", className)}>
      <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
      <label htmlFor={id} className="sr-only">{placeholder}</label>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="h-10 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm focus:border-forest-500 focus:outline-none focus:ring-4 focus:ring-sage-100" />
    </div>
  );
}

export function FilterSelect<T extends string>({ id, label, value, onChange, options }: { id: string; label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <>
      <label htmlFor={id} className="sr-only">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className="h-10 rounded-full border border-line bg-white pl-4 pr-8 text-sm text-ink-soft focus:border-forest-500 focus:outline-none">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </>
  );
}
