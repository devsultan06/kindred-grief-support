"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getUserPermissions } from "@/lib/auth/permissions";
import { authService } from "@/services/auth.service";
import type { PublicUser, UserPermissions } from "@/types";

interface AuthContextValue {
  user: PublicUser | null;
  permissions: UserPermissions;
  ready: boolean;
  setUser: (user: PublicUser | null) => void;
  refresh: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(() => setUser(authService.getCurrentUser()), []);

  useEffect(() => {
    // Hydrate the simulated session from localStorage after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    setReady(true);
  }, [refresh]);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const value = useMemo(
    () => ({ user, permissions: getUserPermissions(user), ready, setUser, refresh, logout }),
    [user, ready, refresh, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

/** For pages rendered inside a RoleGuard, where a user is guaranteed. */
export function useRequiredUser(): PublicUser {
  const { user } = useAuth();
  if (!user) throw new Error("useRequiredUser used outside a guarded area");
  return user;
}
