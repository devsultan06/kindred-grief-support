"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { counsellorService } from "@/services/counsellor.service";
import { counsellingService } from "@/services/counselling.service";
import type { PublicUser } from "@/types";

export function useCounsellors(includeInactive = false) {
  return useQuery({ queryKey: [...queryKeys.counsellors, includeInactive], queryFn: () => counsellorService.list({ includeInactive }) });
}

export function useUserSessions(user: PublicUser) {
  return useQuery({ queryKey: queryKeys.user.sessions(user.id), queryFn: () => counsellingService.listForUser(user) });
}

export function useSessionMessages(sessionId: string, opts: { poll?: boolean } = {}) {
  return useQuery({ queryKey: queryKeys.messages(sessionId), queryFn: () => counsellingService.messages(sessionId), refetchInterval: opts.poll ? 4000 : false });
}
