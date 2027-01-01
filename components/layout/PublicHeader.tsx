"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { useAuth } from "@/components/providers/AuthProvider";
import { ROLE_AREAS } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils/cn";

const links = [
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/#counselling", label: "Counsellors" },
  { href: "/#faq", label: "FAQ" },
];

export function PublicHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/90 backdrop-blur">
      <div className="container-page flex h-[72px] items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn("text-[15px] text-ink-soft transition hover:text-forest-800", pathname === l.href && "text-forest-800")}>{l.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <ButtonLink href={ROLE_AREAS[user.role].home} size="sm">Open dashboard</ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost" size="sm">Sign in</ButtonLink>
              <ButtonLink href="/register" size="sm">Create account</ButtonLink>
            </>
          )}
        </div>
        <button className="rounded-full p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-canvas md:hidden">
          <nav className="container-page flex flex-col py-4" aria-label="Mobile">
            {links.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="py-3 text-ink-soft">{l.label}</Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {user ? (
                <ButtonLink href={ROLE_AREAS[user.role].home} className="col-span-2">Open dashboard</ButtonLink>
              ) : (
                <>
                  <ButtonLink href="/login" variant="outline">Sign in</ButtonLink>
                  <ButtonLink href="/register">Create account</ButtonLink>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
