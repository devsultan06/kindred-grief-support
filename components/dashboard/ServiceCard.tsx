import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function ServiceCard({ href, icon: Icon, title, body, meta, tone = "light" }: { href: string; icon: LucideIcon; title: string; body: string; meta?: string; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <Link href={href} className={cn("group relative flex flex-col justify-between overflow-hidden rounded-3xl p-7 transition", dark ? "bg-forest-800 text-white hover:bg-forest-900" : "border border-line bg-white hover:border-sage-300 hover:shadow-soft")}>
      <div className="flex items-start justify-between">
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", dark ? "bg-forest-700 text-sage-100" : "bg-sage-100 text-forest-700")}><Icon className="h-5 w-5" /></span>
        <ArrowUpRight className={cn("h-5 w-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5", dark ? "text-sage-200" : "text-ink-muted")} />
      </div>
      <div className="mt-10">
        <h3 className={cn("font-serif text-2xl", dark ? "text-white" : "text-forest-900")}>{title}</h3>
        <p className={cn("mt-2 text-[15px] leading-relaxed", dark ? "text-sage-100/80" : "text-ink-muted")}>{body}</p>
        {meta && <p className={cn("mt-5 font-inter text-xs font-medium", dark ? "text-sage-300" : "text-sage-500")}>{meta}</p>}
      </div>
    </Link>
  );
}
