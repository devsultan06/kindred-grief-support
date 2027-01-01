"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { counsellorService } from "@/services/counsellor.service";

export function useCounsellors({ includeInactive = false } = {}) {
  return useQuery({ queryKey: queryKeys.counsellors.list(includeInactive), queryFn: () => counsellorService.list({ includeInactive }) });
}
