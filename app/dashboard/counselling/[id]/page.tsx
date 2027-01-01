"use client";

import { use, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { CounsellingThread } from "@/components/counselling/CounsellingThread";
import { Alert } from "@/components/ui/Feedback";

function RequestedNotice() {
  const params = useSearchParams();
  return params.get("requested") ? <Alert tone="success">Your session request has been sent.</Alert> : null;
}

export default function CounsellingConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const user = useRequiredUser();
  return <CounsellingThread sessionId={id} viewer={{ kind: "user", userId: user.id }} backHref="/dashboard/counselling" notice={<Suspense><RequestedNotice /></Suspense>} />;
}
