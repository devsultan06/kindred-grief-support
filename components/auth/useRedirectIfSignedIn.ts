"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { ROLE_AREAS } from "@/lib/auth/permissions";
import type { Role } from "@/types";

/** Sends an already signed-in user (of the given role, or any role) straight to their dashboard. */
export function useRedirectIfSignedIn(role?: Role) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const shouldRedirect = ready && !!user && (!role || user.role === role);

  useEffect(() => {
    if (shouldRedirect && user) router.replace(ROLE_AREAS[user.role].home);
  }, [shouldRedirect, user, router]);

  return { checking: !ready || shouldRedirect };
}
