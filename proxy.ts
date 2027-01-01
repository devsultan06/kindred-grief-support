import { NextResponse, type NextRequest } from "next/server";
import { enforceUserPermissions } from "@/lib/auth/permissions";
import { decodeClaims, SESSION_COOKIE } from "@/lib/auth/session";

/**
 * Edge-level route protection. Direct URL navigation (e.g. a bereaved user
 * typing /dashboard/ai-companion) is redirected before any page renders.
 * The client-side guards run the same policy again as a second layer.
 */
export function proxy(request: NextRequest) {
  const claims = decodeClaims(request.cookies.get(SESSION_COOKIE)?.value);
  const subject = claims ? { role: claims.role, classification: claims.classification, status: claims.status } : null;
  const result = enforceUserPermissions(subject, request.nextUrl.pathname);

  if (!result.allowed) {
    const url = new URL(result.redirectTo, request.url);
    if (result.reason === "feature-restricted") url.searchParams.set("from", request.nextUrl.pathname);
    if (result.reason === "unauthenticated") url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/counsellor/:path*"],
};
