"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { counsellingService } from "@/services/counselling.service";

export function useUserSessions(userId: string) {
  return useQuery({ queryKey: queryKeys.sessions.forUser(userId), queryFn: () => counsellingService.listForUser(userId) });
}

export function useCounsellorSessions(counsellorId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.sessions.forCounsellor(counsellorId ?? "none"),
    queryFn: () => counsellingService.listForCounsellor(counsellorId!),
    enabled: !!counsellorId,
  });
}
