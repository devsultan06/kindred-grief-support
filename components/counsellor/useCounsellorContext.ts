"use client";

import { useQuery } from "@tanstack/react-query";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { queryKeys } from "@/lib/query/keys";
import { counsellorService } from "@/services/counsellor.service";
import { counsellingService } from "@/services/counselling.service";

export function useCounsellorContext() {
  const user = useRequiredUser();
  const counsellorId = user.counsellorId ?? "";
  const profile = useQuery({ queryKey: queryKeys.counsellor(counsellorId), queryFn: () => counsellorService.get(counsellorId), enabled: !!counsellorId });
  const sessions = useQuery({ queryKey: queryKeys.counsellorPortal.sessions(counsellorId), queryFn: () => counsellingService.listForCounsellor(counsellorId), enabled: !!counsellorId });
  return { user, counsellorId, profile, sessions };
}
