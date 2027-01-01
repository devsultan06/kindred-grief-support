"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getUserPermissions } from "@/lib/auth/permissions";
import { sessionStore } from "@/lib/auth/session-store";
import { authService } from "@/services/auth.service";
import type { PublicUser, UserPermissions } from "@/types";

sessionStore.configure(authService.resolveSession);

interface AuthContextValue {
  user: PublicUser | null;
  permissions: UserPermissions;
  ready: boolean;
  signIn: (user: PublicUser) => void;
  signOut: () => void;
  revalidate: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { user, ready } = useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot, sessionStore.getServerSnapshot);

  const signIn = useCallback((next: PublicUser) => {
    queryClient.clear();
    sessionStore.set(next);
  }, [queryClient]);

  const signOut = useCallback(() => {
    sessionStore.set(null);
    queryClient.clear();
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, ready, permissions: getUserPermissions(user), signIn, signOut, revalidate: sessionStore.revalidate }),
    [user, ready, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

/** For components rendered inside a RoleGuard, where a signed-in user is guaranteed. */
export function useRequiredUser(): PublicUser {
  const { user } = useAuth();
  if (!user) throw new Error("useRequiredUser used outside a guarded area");
  return user;
}
