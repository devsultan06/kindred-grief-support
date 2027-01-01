import type { Role } from "@/types";
import { ROLE_AREAS } from "./permissions";

/** Only follow ?next= when it points inside the signed-in role's own area (no open redirects). */
export function safeNextPath(next: string | null, role: Role): string {
  const { prefix, home } = ROLE_AREAS[role];
  if (!next || !next.startsWith("/") || next.startsWith("//")) return home;
  return next === prefix || next.startsWith(`${prefix}/`) ? next : home;
}
