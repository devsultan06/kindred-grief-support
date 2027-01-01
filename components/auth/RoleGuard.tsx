"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { enforceUserPermissions } from "@/lib/auth/permissions";
import { recordActivity } from "@/services/activity.service";
import { useAuth } from "@/components/providers/AuthProvider";
import { FullPageLoader } from "@/components/ui/Spinner";

/**
 * Client-side enforcement (second layer after proxy.ts). Runs the same
 * centralised policy on every navigation and renders nothing until allowed.
 */
export function RoleGuard({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const result = ready ? enforceUserPermissions(user, pathname) : null;

  useEffect(() => {
    if (!result || result.allowed) return;
    if (result.reason === "feature-restricted" && pathname.startsWith("/dashboard/ai-companion")) {
      recordActivity("safety_redirect", "A bereaved user was redirected from the AI companion to support options", user?.id);
    }
    const target = result.reason === "unauthenticated" ? `${result.redirectTo}?next=${encodeURIComponent(pathname)}` : result.reason === "feature-restricted" ? `${result.redirectTo}?from=${encodeURIComponent(pathname)}` : result.redirectTo;
    router.replace(target);
  }, [result, pathname, router, user?.id]);

  if (!result || !result.allowed) return <FullPageLoader />;
  return <>{children}</>;
}
