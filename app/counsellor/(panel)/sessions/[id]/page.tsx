"use client";

import { use } from "react";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { CounsellingThread } from "@/components/counselling/CounsellingThread";

export default function CounsellorSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const user = useRequiredUser();
  return <CounsellingThread sessionId={id} viewer={{ kind: "counsellor", counsellorId: user.counsellorId ?? "", actorId: user.id }} backHref="/counsellor/sessions" />;
}
