"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CalendarClock, CheckCircle2, MessageSquare, Phone, Video, XCircle } from "lucide-react";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { MessageBubble, SystemMessage, TypingIndicator } from "@/components/chat/MessageBubble";
import { useAutoScroll } from "@/components/chat/useAutoScroll";
import { Avatar } from "@/components/ui/Avatar";
import { SessionStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Alert, EmptyState, Skeleton } from "@/components/ui/Feedback";
import { useSessionMessages } from "@/lib/hooks/useData";
import { queryKeys } from "@/lib/query/keys";
import { capitalise, classificationLabel, formatDateTime } from "@/lib/utils/format";
import { counsellingService } from "@/services/counselling.service";
import type { SessionStatus, SessionType } from "@/types";

const typeIcon: Record<SessionType, typeof Phone> = { chat: MessageSquare, voice: Phone, video: Video };

interface Props {
  sessionId: string;
  viewer: { kind: "user"; userId: string } | { kind: "counsellor"; counsellorId: string; actorId: string };
  backHref: string;
  notice?: React.ReactNode;
}

export function CounsellingThread({ sessionId, viewer, backHref, notice }: Props) {
  const qc = useQueryClient();
  const [replying, setReplying] = useState(false);
  const isUser = viewer.kind === "user";
  const sessionQuery = useQuery({
    queryKey: queryKeys.session_(sessionId),
    queryFn: () => counsellingService.get(sessionId, isUser ? { userId: viewer.userId } : { counsellorId: viewer.counsellorId }),
  });
  const messages = useSessionMessages(sessionId, { poll: true });
  const scrollRef = useAutoScroll<HTMLDivElement>(`${messages.data?.length}-${replying}`);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: queryKeys.messages(sessionId) });
    qc.invalidateQueries({ queryKey: queryKeys.session_(sessionId) });
  };

  const send = useMutation({
    mutationFn: async (body: string) => {
      await counsellingService.sendMessage(sessionId, isUser ? "user" : "counsellor", body);
      refresh();
      if (isUser && sessionQuery.data?.status === "active") {
        setReplying(true);
        try {
          await counsellingService.simulateCounsellorReply(sessionId);
        } finally {
          setReplying(false);
          refresh();
        }
      }
    },
  });

  const setStatus = useMutation({
    mutationFn: (status: SessionStatus) => counsellingService.setStatus(sessionId, status, isUser ? viewer.userId : viewer.actorId),
    onSuccess: () => {
      refresh();
      qc.invalidateQueries({ queryKey: ["counsellor"] });
      qc.invalidateQueries({ queryKey: ["user"] });
    },
  });

  if (sessionQuery.isLoading) return <div className="space-y-4"><Skeleton className="h-20" /><Skeleton className="h-[60vh]" /></div>;
  if (sessionQuery.isError) {
    return <EmptyState icon={XCircle} title="Conversation unavailable" description={sessionQuery.error.message} action={<Link href={backHref} className="text-sm text-forest-700 underline">Go back</Link>} />;
  }

  const s = sessionQuery.data!;
  const TypeIcon = typeIcon[s.type];
  const closed = s.status === "completed" || s.status === "declined";
  const title = isUser ? s.counsellor.name : s.userName;
  const subtitle = isUser ? s.counsellor.title : `${s.userAge ?? "—"} yrs · ${classificationLabel(s.userClassification)} member`;

  return (
    <div className="-mx-5 -my-8 flex h-[calc(100vh-4rem)] flex-col sm:-mx-8 lg:-my-10 lg:h-screen">
      <header className="flex flex-wrap items-center gap-3 border-b border-line bg-white px-5 py-3.5">
        <Link href={backHref} aria-label="Back" className="rounded-full p-2 text-ink-muted hover:bg-cream hover:text-ink"><ArrowLeft className="h-4 w-4" /></Link>
        <Avatar name={title} src={isUser ? s.counsellor.photo : undefined} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><p className="truncate font-medium text-ink">{title}</p><SessionStatusBadge status={s.status} /></div>
          <p className="truncate text-xs text-ink-muted">{subtitle}</p>
        </div>
        <div className="hidden items-center gap-4 text-xs text-ink-muted md:flex">
          <span className="flex items-center gap-1.5"><TypeIcon className="h-3.5 w-3.5" />{capitalise(s.type)} session</span>
          <span className="flex items-center gap-1.5"><CalendarClock className="h-3.5 w-3.5" />{formatDateTime(s.scheduledAt)}</span>
        </div>
        {!isUser && (
          <div className="flex w-full gap-2 sm:w-auto">
            {s.status === "pending" && (
              <>
                <Button size="sm" variant="outline" onClick={() => setStatus.mutate("declined")} loading={setStatus.isPending && setStatus.variables === "declined"}>Decline</Button>
                <Button size="sm" onClick={() => setStatus.mutate("active")} loading={setStatus.isPending && setStatus.variables === "active"}>Accept session</Button>
              </>
            )}
            {s.status === "active" && <Button size="sm" variant="secondary" onClick={() => setStatus.mutate("completed")} loading={setStatus.isPending}><CheckCircle2 className="h-4 w-4" />Mark complete</Button>}
          </div>
        )}
      </header>

      <div ref={scrollRef} className="scrollbar-thin flex-1 overflow-y-auto bg-canvas">
        <div className="mx-auto max-w-3xl space-y-5 px-5 py-8">
          {notice}
          <div className="rounded-2xl border border-line bg-white p-4 text-sm">
            <p className="text-ink-muted">Topic</p>
            <p className="font-medium text-ink">{s.topic}</p>
            {isUser && <p className="mt-2 text-xs text-ink-muted">Counsellor replies in this prototype are simulated and do not come from a real person.</p>}
          </div>
          {messages.data?.map((m) =>
            m.sender === "system" ? <SystemMessage key={m.id} body={m.body} /> : <MessageBubble key={m.id} mine={(m.sender === "user") === isUser} body={m.body} time={m.createdAt} author={(m.sender === "user") === isUser ? undefined : m.sender === "counsellor" ? s.counsellor.name : s.userName} />
          )}
          {replying && <TypingIndicator label={`${s.counsellor.name} is typing…`} />}
          {s.status === "pending" && isUser && (
            <div className="rounded-2xl border border-dashed border-sand-dark bg-white p-5 text-center">
              <p className="text-sm text-ink-soft">Waiting for {s.counsellor.name} to confirm your session.</p>
              <Button size="sm" variant="secondary" className="mt-3" onClick={() => setStatus.mutate("active")} loading={setStatus.isPending}>Simulate counsellor confirmation</Button>
              <p className="mt-2 text-[11px] text-ink-muted">Demo control. In a live product the counsellor confirms from their portal.</p>
            </div>
          )}
          {send.isError && <Alert tone="error">{send.error.message}</Alert>}
        </div>
      </div>

      <div className="mx-auto w-full max-w-3xl">
        {closed ? (
          <div className="border-t border-line bg-white p-4 text-center text-sm text-ink-muted">
            This conversation is closed. {isUser && <Link href="/dashboard/counselling" className="text-forest-700 underline">Request a new session</Link>}
          </div>
        ) : s.status === "pending" && !isUser ? (
          <div className="border-t border-line bg-white p-4 text-center text-sm text-ink-muted">Accept the session to begin messaging.</div>
        ) : (
          <ChatComposer onSend={(t) => send.mutate(t)} disabled={send.isPending} placeholder={s.status === "pending" ? "Add a note for your counsellor…" : "Write a message…"} hint={isUser ? "Messages are visible only to you and your counsellor." : undefined} />
        )}
      </div>
    </div>
  );
}
