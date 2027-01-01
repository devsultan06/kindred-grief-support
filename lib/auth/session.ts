import type { PublicUser, Role, Classification, AccountStatus } from "@/types";

/**
 * SIMULATED session handling. The session lives in localStorage (so a refresh
 * keeps you signed in) and a mirrored cookie lets proxy.ts enforce routes at
 * the edge. This is NOT secure authentication: the cookie is unsigned and can
 * be edited by anyone. A production build would use signed, httpOnly tokens.
 */
export const SESSION_KEY = "kindred.session";
export const SESSION_COOKIE = "kindred_session";

export interface SessionClaims {
  userId: string;
  role: Role;
  classification?: Classification;
  status: AccountStatus;
}

export function encodeClaims(claims: SessionClaims) {
  return encodeURIComponent(btoa(JSON.stringify(claims)));
}

export function decodeClaims(value: string | undefined): SessionClaims | null {
  if (!value) return null;
  try {
    return JSON.parse(atob(decodeURIComponent(value))) as SessionClaims;
  } catch {
    return null;
  }
}

export function persistSession(user: PublicUser) {
  const claims: SessionClaims = { userId: user.id, role: user.role, classification: user.classification, status: user.status };
  window.localStorage.setItem(SESSION_KEY, user.id);
  document.cookie = `${SESSION_COOKIE}=${encodeClaims(claims)}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

export function getStoredSessionUserId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(SESSION_KEY);
}
