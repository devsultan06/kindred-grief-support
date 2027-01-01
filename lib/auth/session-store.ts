import type { PublicUser } from "@/types";
import { clearSession, persistSession } from "./session";

/**
 * Single source of truth for the signed-in user on the client.
 * Consumed with useSyncExternalStore, so components never copy the session
 * into local state and there is no hydration effect to keep in sync.
 */
export interface SessionSnapshot {
  user: PublicUser | null;
  ready: boolean;
}

type Resolver = () => PublicUser | null;

const SERVER_SNAPSHOT: SessionSnapshot = { user: null, ready: false };
let snapshot: SessionSnapshot = SERVER_SNAPSHOT;
let resolver: Resolver = () => null;
const listeners = new Set<() => void>();

function emit(next: SessionSnapshot) {
  snapshot = next;
  listeners.forEach((l) => l());
}

function sameUser(a: PublicUser | null, b: PublicUser | null) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export const sessionStore = {
  /** Registers how to resolve the current user from storage (provided by the auth service). */
  configure(resolve: Resolver) {
    resolver = resolve;
  },

  subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) {
      window.addEventListener("storage", sessionStore.revalidate);
      sessionStore.revalidate();
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener("storage", sessionStore.revalidate);
    };
  },

  getSnapshot: () => snapshot,
  getServerSnapshot: () => SERVER_SNAPSHOT,

  /** Start or end a session. Persists it for refreshes and for proxy.ts. */
  set(user: PublicUser | null) {
    if (user) persistSession(user);
    else clearSession();
    emit({ user, ready: true });
  },

  /** Re-read the stored account, e.g. after an admin changed this user's classification or status. */
  revalidate() {
    const user = resolver();
    if (user) persistSession(user);
    else clearSession();
    if (!snapshot.ready || !sameUser(snapshot.user, user)) emit({ user, ready: true });
  },
};
