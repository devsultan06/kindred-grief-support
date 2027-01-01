import type { PublicUser, Role, UserPermissions } from "@/types";

/**
 * Centralised access policy for Kindred.
 *
 * Every guard in the app (the edge proxy, the client route guards and the mock
 * services) calls these pure functions, so the policy lives in one place and
 * can be unit-tested without rendering anything.
 *
 * Policy (prototype, not clinically validated):
 *  - Non-bereaved users: AI companion + human counselling
 *  - Bereaved users:     human counselling only
 */
type PolicySubject = Pick<PublicUser, "role" | "classification" | "status"> | null | undefined;

export const SAFETY_ROUTE = "/dashboard/safety";

export function canAccessAI(user: PolicySubject): boolean {
  return !!user && user.status === "active" && user.role === "user" && user.classification === "non-bereaved";
}

export function canAccessCounselling(user: PolicySubject): boolean {
  return !!user && user.status === "active" && user.role === "user";
}

export function getUserPermissions(user: PolicySubject): UserPermissions {
  return {
    canAccessAI: canAccessAI(user),
    canAccessCounselling: canAccessCounselling(user),
    canManageProfile: !!user && user.status === "active",
  };
}

/** Which role owns which area of the app. */
export const ROLE_AREAS: Record<Role, { prefix: string; home: string; login: string }> = {
  user: { prefix: "/dashboard", home: "/dashboard", login: "/login" },
  admin: { prefix: "/admin", home: "/admin/dashboard", login: "/admin/login" },
  counsellor: { prefix: "/counsellor", home: "/counsellor/dashboard", login: "/counsellor/login" },
};

const PUBLIC_AREA_PATHS = ["/admin/login", "/counsellor/login"];

/** Feature-level rules inside the user area. */
const FEATURE_RULES: { prefix: string; check: (u: PolicySubject) => boolean; fallback: string }[] = [
  { prefix: "/dashboard/ai-companion", check: canAccessAI, fallback: SAFETY_ROUTE },
  { prefix: "/dashboard/counselling", check: canAccessCounselling, fallback: "/dashboard" },
];

export type EnforcementResult =
  | { allowed: true }
  | { allowed: false; redirectTo: string; reason: "unauthenticated" | "wrong-role" | "feature-restricted" | "deactivated" };

function areaFor(pathname: string): Role | null {
  if (PUBLIC_AREA_PATHS.some((p) => pathname.startsWith(p))) return null;
  const match = (Object.keys(ROLE_AREAS) as Role[]).find((role) => {
    const { prefix } = ROLE_AREAS[role];
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
  return match ?? null;
}

/**
 * Decide whether `user` may view `pathname`. Returns where to send them if not.
 * Used by proxy.ts (edge) and by the client-side guards (defence in depth).
 */
export function enforceUserPermissions(user: PolicySubject, pathname: string): EnforcementResult {
  const area = areaFor(pathname);
  if (!area) return { allowed: true };

  if (!user) return { allowed: false, redirectTo: ROLE_AREAS[area].login, reason: "unauthenticated" };
  if (user.status !== "active") return { allowed: false, redirectTo: ROLE_AREAS[area].login, reason: "deactivated" };
  if (user.role !== area) return { allowed: false, redirectTo: ROLE_AREAS[user.role].home, reason: "wrong-role" };

  const rule = FEATURE_RULES.find((r) => pathname === r.prefix || pathname.startsWith(`${r.prefix}/`));
  if (rule && !rule.check(user)) return { allowed: false, redirectTo: rule.fallback, reason: "feature-restricted" };

  return { allowed: true };
}

export class PermissionError extends Error {
  constructor(message = "You don't have access to this feature.") {
    super(message);
    this.name = "PermissionError";
  }
}
