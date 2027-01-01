"use client";

import { useQuery } from "@tanstack/react-query";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { useCounsellorSessions } from "@/lib/hooks/useSessions";
import { queryKeys } from "@/lib/query/keys";
import { counsellorService } from "@/services/counsellor.service";

export function useCounsellorContext() {
  const user = useRequiredUser();
  const counsellorId = user.counsellorId ?? "";
  const profile = useQuery({ queryKey: queryKeys.counsellors.detail(counsellorId), queryFn: () => counsellorService.get(counsellorId), enabled: !!counsellorId });
  const sessions = useCounsellorSessions(counsellorId || undefined);
  return { user, counsellorId, profile, sessions };
}
