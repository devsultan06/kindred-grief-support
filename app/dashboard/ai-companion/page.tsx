"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { History, Plus, Sparkles, Trash2, X } from "lucide-react";
import { useAuth, useRequiredUser } from "@/components/providers/AuthProvider";
import { ChatComposer } from "@/components/chat/ChatComposer";
import { MessageBubble, TypingIndicator } from "@/components/chat/MessageBubble";
import { useAutoScroll } from "@/components/chat/useAutoScroll";
import { Alert, Skeleton } from "@/components/ui/Feedback";
import { Button } from "@/components/ui/Button";
import { queryKeys } from "@/lib/query/keys";
import { cn } from "@/lib/utils/cn";
import { timeAgo } from "@/lib/utils/format";
import { aiChatService } from "@/services/ai-chat.service";
import type { AIConversation } from "@/types";

const starters = ["I've had a stressful week", "I'm finding it hard to sleep", "I feel a bit lonely lately", "Help me reflect on today"];

export default function AICompanionPage() {
  const user = useRequiredUser();
  const { permissions } = useAuth();
  const qc = useQueryClient();
  const key = queryKeys.ai.conversations(user.id);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [typing, setTyping] = useState(false);

  // Third layer: the page itself refuses to render the chat without permission.
  const conversations = useQuery({ queryKey: key, queryFn: () => aiChatService.listConversations(user), enabled: permissions.canAccessAI });
  const active = conversations.data?.find((c) => c.id === activeId) ?? null;
  const scrollRef = useAutoScroll<HTMLDivElement>(`${active?.messages.length}-${typing}`);

  useEffect(() => {
    if (!activeId && conversations.data?.length) setActiveId(conversations.data[0].id); // eslint-disable-line react-hooks/set-state-in-effect
  }, [activeId, conversations.data]);

  const upsert = (c: AIConversation) => qc.setQueryData<AIConversation[]>(key, (old = []) => [c, ...old.filter((o) => o.id !== c.id)]);

  const create = useMutation({
    mutationFn: () => aiChatService.createConversation(user),
    onSuccess: (c) => { upsert(c); setActiveId(c.id); setShowHistory(false); },
  });

  const remove = useMutation({
    mutationFn: (id: string) => aiChatService.deleteConversation(user, id),
    onSuccess: (_, id) => {
      qc.setQueryData<AIConversation[]>(key, (old = []) => old.filter((o) => o.id !== id));
      if (activeId === id) setActiveId(null);
    },
  });

  const send = useMutation({
    mutationFn: async (text: string) => {
      let convoId = activeId;
      if (!convoId) {
        const c = await aiChatService.createConversation(user);
        convoId = c.id;
        setActiveId(c.id);
      }
      upsert(await aiChatService.addUserMessage(user, convoId, text));
      setTyping(true);
      try {
        upsert(await aiChatService.generateReply(user, convoId));
      } finally {
        setTyping(false);
      }
    },
  });

  if (!permissions.canAccessAI) return null;

  const history = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between p-4">
        <p className="text-sm font-medium text-ink">Conversations</p>
        <Button size="sm" variant="secondary" onClick={() => create.mutate()} loading={create.isPending}><Plus className="h-4 w-4" />New</Button>
      </div>
      <div className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-2 pb-4">
        {conversations.isLoading && <div className="space-y-2 px-2"><Skeleton className="h-12" /><Skeleton className="h-12" /></div>}
        {conversations.data?.length === 0 && <p className="px-3 py-6 text-sm text-ink-muted">No conversations yet. Start one whenever you like.</p>}
        {conversations.data?.map((c) => (
          <div key={c.id} className={cn("group flex items-center rounded-xl transition", c.id === activeId ? "bg-white shadow-soft" : "hover:bg-white/70")}>
            <button onClick={() => { setActiveId(c.id); setShowHistory(false); }} className="min-w-0 flex-1 px-3 py-2.5 text-left">
              <p className="truncate text-sm font-medium text-ink">{c.title}</p>
              <p className="text-xs text-ink-muted">{timeAgo(c.updatedAt)} · {c.messages.length} messages</p>
            </button>
            <button onClick={() => remove.mutate(c.id)} aria-label={`Delete ${c.title}`} className="mr-1 rounded-lg p-2 text-ink-muted opacity-0 transition hover:bg-cream hover:text-rose-600 focus:opacity-100 group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="-mx-5 -my-8 flex h-[calc(100vh-4rem)] sm:-mx-8 lg:-my-10 lg:h-screen">
      <aside className="hidden w-72 shrink-0 border-r border-line bg-cream/50 md:block">{history}</aside>
      {showHistory && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-forest-900/30" onClick={() => setShowHistory(false)} />
          <aside className="absolute inset-y-0 left-0 w-[85%] max-w-xs bg-canvas">
            <button onClick={() => setShowHistory(false)} aria-label="Close history" className="absolute right-3 top-3 z-10 rounded-full p-2"><X className="h-4 w-4" /></button>
            <div className="pt-8 h-full">{history}</div>
          </aside>
        </div>
      )}

      <section className="flex min-w-0 flex-1 flex-col bg-canvas">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-white px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest-700 text-sage-100"><Sparkles className="h-[18px] w-[18px]" /></span>
            <div className="min-w-0">
              <p className="truncate font-medium text-ink">Willow <span className="ml-1 rounded-full bg-sage-100 px-2 py-0.5 font-inter text-[10px] font-semibold uppercase tracking-wider text-forest-700">AI companion</span></p>
              <p className="truncate text-xs text-ink-muted">{active ? active.title : "A gentle space to think out loud"}</p>
            </div>
          </div>
          <div className="flex gap-1">
            <Button size="sm" variant="ghost" className="md:hidden" onClick={() => setShowHistory(true)} aria-label="Conversation history"><History className="h-4 w-4" /></Button>
            <Button size="sm" variant="outline" onClick={() => create.mutate()}><Plus className="h-4 w-4" /><span className="hidden sm:inline">New conversation</span></Button>
          </div>
        </header>

        <div ref={scrollRef} className="scrollbar-thin flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-5 px-5 py-8">
            <Alert tone="info">
              Willow is a simulated AI companion for reflection and everyday support. It is not a therapist, medical professional or emergency service. For urgent help, visit <a href="/dashboard/safety" className="underline">Support & safety</a>.
            </Alert>
            {!active || active.messages.length === 0 ? (
              <div className="py-10 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-100 text-forest-700"><Sparkles className="h-6 w-6" /></span>
                <h2 className="mt-5 font-serif text-3xl text-forest-900">What&apos;s on your mind?</h2>
                <p className="mx-auto mt-2 max-w-sm text-ink-muted">Start wherever feels natural. There&apos;s no right way to begin.</p>
                <div className="mx-auto mt-8 grid max-w-lg gap-2 sm:grid-cols-2">
                  {starters.map((s) => (
                    <button key={s} onClick={() => send.mutate(s)} disabled={send.isPending} className="rounded-2xl border border-line bg-white px-4 py-3 text-left text-sm text-ink-soft transition hover:border-sage-300 hover:text-ink">{s}</button>
                  ))}
                </div>
              </div>
            ) : (
              active.messages.map((m) => <MessageBubble key={m.id} mine={m.role === "user"} body={m.body} time={m.createdAt} />)
            )}
            {typing && <TypingIndicator label="Willow is writing…" />}
            {send.isError && <Alert tone="error">{send.error.message}</Alert>}
          </div>
        </div>
        <div className="mx-auto w-full max-w-3xl">
          <ChatComposer onSend={(t) => send.mutate(t)} disabled={send.isPending} placeholder="Share what's on your mind…" hint="Press Enter to send, Shift + Enter for a new line. Conversations are saved on this device." />
        </div>
        <p className="sr-only" aria-live="polite">{typing ? "Willow is writing" : ""}</p>
      </section>
    </div>
  );
}
