"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { enforceUserPermissions, type EnforcementResult } from "@/lib/auth/permissions";
import { recordActivity } from "@/services/activity.service";
import { useAuth } from "@/components/providers/AuthProvider";
import { FullPageLoader } from "@/components/ui/Spinner";

function redirectTarget(result: Extract<EnforcementResult, { allowed: false }>, pathname: string) {
  if (result.reason === "unauthenticated") return `${result.redirectTo}?next=${encodeURIComponent(pathname)}`;
  if (result.reason === "feature-restricted") return `${result.redirectTo}?from=${encodeURIComponent(pathname)}`;
  return result.redirectTo;
}

/**
 * Client-side enforcement: the second layer after proxy.ts. It runs the same
 * centralised policy, re-reads the stored account on every navigation (so an
 * admin's change to classification or status applies without a reload), and
 * renders nothing until access is allowed.
 */
export function RoleGuard({ children }: { children: React.ReactNode }) {
  const { user, ready, revalidate } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const loggedRedirect = useRef<string | null>(null);
  const result = ready ? enforceUserPermissions(user, pathname) : null;

  useEffect(() => {
    revalidate();
  }, [pathname, revalidate]);

  useEffect(() => {
    if (!result || result.allowed) return;
    if (result.reason === "feature-restricted" && loggedRedirect.current !== pathname) {
      loggedRedirect.current = pathname;
      recordActivity("safety_redirect", "A member was redirected from a restricted feature to support options", user?.id);
    }
    router.replace(redirectTarget(result, pathname));
  }, [result, pathname, router, user?.id]);

  if (!result || !result.allowed) return <FullPageLoader />;
  return <>{children}</>;
}
