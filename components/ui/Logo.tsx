import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <rect width="32" height="32" rx="10" className="fill-forest-700" />
      <path d="M16 24c-4.8-3-8-6-8-9.6A3.9 3.9 0 0 1 12 10.5c1.7 0 3 .9 4 2.3 1-1.4 2.3-2.3 4-2.3a3.9 3.9 0 0 1 4 3.9C24 18 20.8 21 16 24Z" className="fill-sage-200" />
      <path d="M16 12.8V24" className="stroke-forest-700" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = "/", suffix, tone = "dark" }: { href?: string; suffix?: string; tone?: "dark" | "light" }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="Kindred home">
      <LogoMark />
      <span className={cn("font-serif text-[1.35rem] tracking-tight", tone === "dark" ? "text-forest-900" : "text-white")}>Kindred</span>
      {suffix && <span className="rounded-full bg-sage-100 px-2 py-0.5 font-inter text-[10px] font-semibold uppercase tracking-wider text-forest-700">{suffix}</span>}
    </Link>
  );
}
