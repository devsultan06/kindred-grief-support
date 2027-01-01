import { canAccessAI } from "@/lib/auth/permissions";
import { readDb, updateDb } from "@/lib/storage/db";
import { createId, delay } from "@/lib/utils/id";
import type { AIConversation, AIMessage, Database } from "@/types";
import { requireUser } from "./access";
import { logActivity } from "./activity.service";
import { ServiceError } from "./errors";

/**
 * Simulated AI companion. No model is called: replies are chosen from themed,
 * empathetic templates using simple keyword matching. The service itself checks
 * canAccessAI(), so even a crafted call from a bereaved account is refused.
 */
type Theme = { keywords: RegExp; replies: string[] };

const themes: Theme[] = [
  {
    keywords: /\b(sleep|tired|exhaust|insomnia|rest)\b/i,
    replies: [
      "Sleep can be one of the first things to go when the mind is busy. What usually happens in the hour before you try to sleep?",
      "Being tired in that deep way affects everything. Have you noticed anything that helps even a little, like a walk, less screen time, or writing things down?",
    ],
  },
  {
    keywords: /\b(work|job|boss|deadline|career|office)\b/i,
    replies: [
      "Work pressure has a way of following us home. What part of it feels heaviest at the moment?",
      "It sounds like work is taking up a lot of space right now. If you could change one small thing about your week, what would it be?",
    ],
  },
  {
    keywords: /\b(anxious|anxiety|worry|worried|nervous|panic|stress)\b/i,
    replies: [
      "Anxiety can feel very physical. Would it help to try a slow breath together: in for four, hold for four, out for six?",
      "Worry often tries to protect us by imagining every outcome. What's the thought that keeps coming back?",
    ],
  },
  {
    keywords: /\b(lonely|alone|isolated|nobody|no one)\b/i,
    replies: [
      "Feeling alone is hard, especially when you're surrounded by busy lives. Is there someone you've been meaning to reach out to?",
      "Thank you for telling me. Loneliness is more common than people admit. What does connection look like for you on a good day?",
    ],
  },
  {
    keywords: /\b(sad|down|low|cry|crying|empty|hopeless)\b/i,
    replies: [
      "I'm sorry you're feeling low. You don't have to explain it perfectly. What has today been like?",
      "It's okay to feel this way. If these feelings have been building for a while, speaking with one of our human counsellors could really help.",
    ],
  },
  {
    keywords: /\b(family|mother|father|mum|dad|parent|partner|friend|relationship)\b/i,
    replies: [
      "Relationships with people close to us can bring both comfort and strain. How have things been between you lately?",
      "It sounds like this person matters a lot to you. What would you like them to understand?",
    ],
  },
  {
    keywords: /\b(grateful|better|good|happy|thanks|thank you)\b/i,
    replies: [
      "I'm really glad to hear that. What do you think contributed to feeling a bit better?",
      "That's lovely. It's worth pausing to notice good moments. Is there anything you'd like to carry into tomorrow?",
    ],
  },
];

const general = [
  "I'm here and listening. Can you tell me a bit more about that?",
  "That sounds important. How long have you been feeling this way?",
  "Thank you for sharing. What would feel most supportive right now: talking it through, or thinking about a next step?",
  "I hear you. If you imagine a friend in your position, what would you want them to know?",
  "Let's slow down for a moment. What's one thing you noticed about how you felt today?",
];

const crisis = /\b(suicide|suicidal|kill myself|end my life|self[- ]?harm|hurt myself)\b/i;
const CRISIS_REPLY =
  "I'm really glad you told me. I'm an AI companion and can't provide emergency help. If you are in immediate danger, please contact your local emergency services now. You can also open the Support page for crisis contacts, or request a human counsellor from the Counselling section.";

function pickReply(text: string, history: AIMessage[]): string {
  if (crisis.test(text)) return CRISIS_REPLY;
  const used = new Set(history.filter((m) => m.role === "assistant").map((m) => m.body));
  const theme = themes.find((t) => t.keywords.test(text));
  const pool = (theme?.replies ?? []).concat(general).filter((r) => !used.has(r));
  const candidates = pool.length ? pool : general;
  return candidates[Math.floor(Math.random() * Math.min(candidates.length, theme ? 2 : candidates.length))];
}

export const AI_DISABLED_MESSAGE = "The AI companion is temporarily unavailable. Human counselling is still open.";

function assertAccess(db: Database, userId: string) {
  const user = requireUser(db, userId, canAccessAI, "The AI companion isn't available for this account.");
  if (!db.settings.aiCompanionEnabled) throw new ServiceError(AI_DISABLED_MESSAGE, "FORBIDDEN");
  return user;
}

function findConversation(db: Database, userId: string, conversationId: string) {
  const convo = db.aiConversations.find((c) => c.id === conversationId && c.userId === userId);
  if (!convo) throw new ServiceError("Conversation not found", "NOT_FOUND");
  return convo;
}

export const aiChatService = {
  async listConversations(userId: string): Promise<AIConversation[]> {
    await delay(300);
    const db = readDb();
    assertAccess(db, userId);
    return db.aiConversations.filter((c) => c.userId === userId).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  async createConversation(userId: string): Promise<AIConversation> {
    await delay(200);
    return updateDb((db) => {
      const user = assertAccess(db, userId);
      const now = new Date().toISOString();
      const convo: AIConversation = { id: createId("ai"), userId, title: "New conversation", createdAt: now, updatedAt: now, messages: [] };
      db.aiConversations.push(convo);
      logActivity(db, "ai_conversation", `${user.fullName} started an AI companion conversation`, userId);
      return convo;
    });
  },

  async deleteConversation(userId: string, conversationId: string): Promise<void> {
    await delay(200);
    updateDb((db) => {
      assertAccess(db, userId);
      db.aiConversations = db.aiConversations.filter((c) => !(c.id === conversationId && c.userId === userId));
    });
  },

  /** Append the member's message; resolves immediately so it renders before the reply. */
  async addUserMessage(userId: string, conversationId: string, body: string): Promise<AIConversation> {
    return updateDb((db) => {
      assertAccess(db, userId);
      const convo = findConversation(db, userId, conversationId);
      const text = body.trim();
      const now = new Date().toISOString();
      convo.messages.push({ id: createId("msg"), role: "user", body: text, createdAt: now });
      if (convo.messages.length === 1) convo.title = text.length > 48 ? `${text.slice(0, 48)}…` : text;
      convo.updatedAt = now;
      return convo;
    });
  },

  /** Produce a simulated reply after a realistic delay. */
  async generateReply(userId: string, conversationId: string): Promise<AIConversation> {
    await delay(1100 + Math.random() * 1100);
    return updateDb((db) => {
      assertAccess(db, userId);
      const convo = findConversation(db, userId, conversationId);
      const lastUser = convo.messages.findLast((m) => m.role === "user");
      const now = new Date().toISOString();
      convo.messages.push({ id: createId("msg"), role: "assistant", body: pickReply(lastUser?.body ?? "", convo.messages), createdAt: now });
      convo.updatedAt = now;
      return convo;
    });
  },
};
