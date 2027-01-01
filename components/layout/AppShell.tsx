"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { Drawer } from "@/components/ui/Drawer";
import { useAuth, useRequiredUser } from "@/components/providers/AuthProvider";
import { NAVIGATION, isFullBleedRoute, type NavItem } from "@/lib/navigation";
import { ROLE_AREAS } from "@/lib/auth/permissions";
import { classificationLabel } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { Role } from "@/types";

/** Each role gets a visibly different shell so staff never confuse admin, counsellor and member areas. */
const THEMES: Record<Role, { aside: string; drawer: string; item: string; active: string; muted: string; card: string; name: string; suffix?: string; tone: "dark" | "light" }> = {
  user: { aside: "bg-cream/70 border-line", drawer: "bg-cream", item: "text-ink-soft hover:bg-white hover:text-ink", active: "bg-white text-forest-800 shadow-soft", muted: "text-ink-muted", card: "bg-white ring-1 ring-line", name: "text-ink", tone: "dark" },
  counsellor: { aside: "bg-white border-line", drawer: "bg-white", item: "text-ink-soft hover:bg-cream hover:text-ink", active: "bg-sage-100 text-forest-800", muted: "text-ink-muted", card: "bg-canvas ring-1 ring-line", name: "text-ink", suffix: "Counsellor", tone: "dark" },
  admin: { aside: "bg-forest-900 border-forest-800 text-white", drawer: "bg-forest-900 text-white", item: "text-sage-200/80 hover:bg-forest-800 hover:text-white", active: "bg-forest-700 text-white", muted: "text-sage-300/70", card: "bg-forest-800", name: "text-white", suffix: "Admin", tone: "light" },
};

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function roleSubtitle(role: Role, classification?: Parameters<typeof classificationLabel>[0]) {
  if (role === "admin") return "Administrator";
  if (role === "counsellor") return "Counsellor";
  return `${classificationLabel(classification)} member`;
}

export function AppShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const user = useRequiredUser();
  const { permissions, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = THEMES[role];
  const items = NAVIGATION[role].items.filter((i) => !i.requires || permissions[i.requires]);
  const fullBleed = isFullBleedRoute(pathname);

  function handleSignOut() {
    signOut();
    router.replace(ROLE_AREAS[role].login);
  }

  const sidebarContent = (
    <>
      <div className="px-6 py-6"><Logo href={ROLE_AREAS[role].home} suffix={theme.suffix} tone={theme.tone} /></div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label={`${NAVIGATION[role].label} navigation`}>
        <p className={cn("px-3 pb-2 font-inter text-[10px] font-semibold uppercase tracking-[0.16em]", theme.muted)}>{NAVIGATION[role].label}</p>
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition", active ? theme.active : theme.item)}>
              <item.icon className="h-[18px] w-[18px]" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className={cn("m-3 flex items-center gap-3 rounded-2xl p-3", theme.card)}>
        <Avatar name={user.fullName} />
        <div className="min-w-0 flex-1">
          <p className={cn("truncate text-sm font-medium", theme.name)}>{user.fullName}</p>
          <p className={cn("truncate text-xs", theme.muted)}>{roleSubtitle(role, user.classification)}</p>
        </div>
        <button type="button" onClick={handleSignOut} aria-label="Sign out" title="Sign out" className={cn("rounded-lg p-2 transition", role === "admin" ? "text-sage-200 hover:bg-forest-700" : "text-ink-muted hover:bg-cream hover:text-ink")}>
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">Skip to content</a>
      <aside className={cn("sticky top-0 hidden h-dvh flex-col border-r lg:flex", theme.aside)}>{sidebarContent}</aside>

      <header className={cn("sticky top-0 z-30 flex h-16 items-center justify-between border-b px-5 lg:hidden", role === "admin" ? "border-forest-800 bg-forest-900" : "border-line bg-canvas/95 backdrop-blur")}>
        <Logo href={ROLE_AREAS[role].home} suffix={theme.suffix} tone={theme.tone} />
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open navigation" aria-expanded={menuOpen} className={cn("rounded-full p-2", role === "admin" ? "text-white" : "text-ink")}><Menu className="h-5 w-5" /></button>
      </header>
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} label="Navigation" className={theme.drawer}>{sidebarContent}</Drawer>

      <main id="main-content" className="min-w-0">
        {fullBleed ? (
          <div className="h-[calc(100dvh-4rem)] lg:h-dvh">{children}</div>
        ) : (
          <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-10">{children}</div>
        )}
      </main>
    </div>
  );
}
