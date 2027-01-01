import { CalendarClock, Home, LayoutDashboard, LifeBuoy, MessageCircleHeart, Settings, Stethoscope, UserRound, Users, UsersRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserPermissions, Role } from "@/types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Permission required for the item to be shown (UI only; routes are enforced separately). */
  requires?: keyof UserPermissions;
  exact?: boolean;
}

export const NAVIGATION: Record<Role, { label: string; items: NavItem[] }> = {
  user: {
    label: "Member",
    items: [
      { href: "/dashboard", label: "Home", icon: Home, exact: true },
      { href: "/dashboard/ai-companion", label: "AI Companion", icon: MessageCircleHeart, requires: "canAccessAI" },
      { href: "/dashboard/counselling", label: "Counselling", icon: UsersRound, requires: "canAccessCounselling" },
      { href: "/dashboard/safety", label: "Support & safety", icon: LifeBuoy },
      { href: "/dashboard/profile", label: "Profile", icon: UserRound },
    ],
  },
  admin: {
    label: "Administration",
    items: [
      { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/admin/users", label: "Users", icon: Users },
      { href: "/admin/counsellors", label: "Counsellors", icon: Stethoscope },
      { href: "/admin/sessions", label: "Sessions", icon: CalendarClock },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
  counsellor: {
    label: "Counsellor",
    items: [
      { href: "/counsellor/dashboard", label: "Today", icon: Home },
      { href: "/counsellor/sessions", label: "Sessions", icon: CalendarClock },
    ],
  },
};

/** Routes that render edge-to-edge (chat screens) instead of inside the padded page container. */
const FULL_BLEED_ROUTES = [/^\/dashboard\/ai-companion$/, /^\/dashboard\/counselling\/[^/]+$/, /^\/counsellor\/sessions\/[^/]+$/];

export function isFullBleedRoute(pathname: string) {
  return FULL_BLEED_ROUTES.some((r) => r.test(pathname));
}
