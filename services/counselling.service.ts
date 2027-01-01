import { canAccessCounselling } from "@/lib/auth/permissions";
import { readDb, updateDb } from "@/lib/storage/db";
import { createId, delay } from "@/lib/utils/id";
import type { SessionRequestInput } from "@/lib/validations/counsellor";
import type { Counsellor, CounsellingMessage, CounsellingSession, PublicUser, SessionStatus } from "@/types";
import { logActivity } from "./activity.service";
import { ServiceError } from "./errors";

export interface SessionWithPeople extends CounsellingSession {
  counsellor: Counsellor;
  userName: string;
  userAge?: number;
  userClassification?: PublicUser["classification"];
  lastMessage?: CounsellingMessage;
}

function hydrate(session: CounsellingSession): SessionWithPeople {
  const db = readDb();
  const counsellor = db.counsellors.find((c) => c.id === session.counsellorId)!;
  const user = db.users.find((u) => u.id === session.userId);
  const thread = db.messages.filter((msg) => msg.sessionId === session.id);
  return {
    ...session,
    counsellor,
    userName: user?.fullName ?? "Unknown member",
    userAge: user?.age,
    userClassification: user?.classification,
    lastMessage: thread[thread.length - 1],
  };
}

const simulatedReplies = [
  "Thank you for sharing that with me. Take your time, there's no rush here.",
  "That makes a lot of sense given everything you've described. How are you feeling as you write this?",
  "I'm hearing how much this matters to you. What would feel most helpful to focus on right now?",
  "It's completely understandable to feel that way. Would you like to explore it a little more together?",
  "You've been carrying a lot. I'm glad you're giving yourself space to talk about it.",
];

export const counsellingService = {
  async listForUser(user: PublicUser): Promise<SessionWithPeople[]> {
    await delay(350);
    if (!canAccessCounselling(user)) throw new ServiceError("Counselling isn't available for this account.", "FORBIDDEN");
    return readDb().sessions.filter((s) => s.userId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(hydrate);
  },

  async listForCounsellor(counsellorId: string): Promise<SessionWithPeople[]> {
    await delay(350);
    return readDb().sessions.filter((s) => s.counsellorId === counsellorId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(hydrate);
  },

  async listAll(): Promise<SessionWithPeople[]> {
    await delay(350);
    return readDb().sessions.slice().sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt)).map(hydrate);
  },

  /** Fetch a session, checking that the viewer is a participant. */
  async get(sessionId: string, viewer: { userId?: string; counsellorId?: string }): Promise<SessionWithPeople> {
    await delay(250);
    const s = readDb().sessions.find((x) => x.id === sessionId);
    if (!s) throw new ServiceError("This conversation could not be found.", "NOT_FOUND");
    const isParticipant = (viewer.userId && s.userId === viewer.userId) || (viewer.counsellorId && s.counsellorId === viewer.counsellorId);
    if (!isParticipant) throw new ServiceError("You don't have access to this conversation.", "FORBIDDEN");
    return hydrate(s);
  },

  async messages(sessionId: string): Promise<CounsellingMessage[]> {
    await delay(200);
    return readDb().messages.filter((msg) => msg.sessionId === sessionId);
  },

  async requestSession(user: PublicUser, counsellorId: string, input: SessionRequestInput): Promise<CounsellingSession> {
    await delay(700);
    if (!canAccessCounselling(user)) throw new ServiceError("Counselling isn't available for this account.", "FORBIDDEN");
    return updateDb((db) => {
      const counsellor = db.counsellors.find((c) => c.id === counsellorId && c.active);
      if (!counsellor) throw new ServiceError("This counsellor isn't taking requests right now.");
      const open = db.sessions.find((s) => s.userId === user.id && s.counsellorId === counsellorId && (s.status === "pending" || s.status === "active"));
      if (open) throw new ServiceError(`You already have an open session with ${counsellor.name}.`, "CONFLICT");
      const now = new Date().toISOString();
      const session: CounsellingSession = {
        id: createId("s"),
        userId: user.id,
        counsellorId,
        status: "pending",
        type: input.type,
        topic: input.topic,
        scheduledAt: new Date(input.preferredDate).toISOString(),
        createdAt: now,
      };
      db.sessions.push(session);
      db.messages.push({ id: createId("m"), sessionId: session.id, sender: "system", body: `Session requested. ${counsellor.name} will confirm shortly (simulated).`, createdAt: now });
      logActivity(db, "session_requested", `${user.fullName} requested a ${input.type} session with ${counsellor.name}`, user.id);
      return session;
    });
  },

  async sendMessage(sessionId: string, sender: "user" | "counsellor", body: string): Promise<CounsellingMessage> {
    await delay(250);
    return updateDb((db) => {
      const s = db.sessions.find((x) => x.id === sessionId);
      if (!s) throw new ServiceError("Conversation not found", "NOT_FOUND");
      if (s.status === "completed" || s.status === "declined") throw new ServiceError("This conversation is closed.");
      const msg: CounsellingMessage = { id: createId("m"), sessionId, sender, body: body.trim(), createdAt: new Date().toISOString() };
      db.messages.push(msg);
      return msg;
    });
  },

  /** Demo-only: produce a counsellor reply so the member side feels alive. */
  async simulateCounsellorReply(sessionId: string): Promise<CounsellingMessage | null> {
    await delay(1800 + Math.random() * 1200);
    return updateDb((db) => {
      const s = db.sessions.find((x) => x.id === sessionId);
      if (!s || s.status !== "active") return null;
      const count = db.messages.filter((x) => x.sessionId === sessionId && x.sender === "counsellor").length;
      const msg: CounsellingMessage = { id: createId("m"), sessionId, sender: "counsellor", body: simulatedReplies[count % simulatedReplies.length], createdAt: new Date().toISOString() };
      db.messages.push(msg);
      return msg;
    });
  },

  async setStatus(sessionId: string, status: SessionStatus, actorId: string) {
    await delay(400);
    return updateDb((db) => {
      const s = db.sessions.find((x) => x.id === sessionId);
      if (!s) throw new ServiceError("Session not found", "NOT_FOUND");
      s.status = status;
      const counsellor = db.counsellors.find((c) => c.id === s.counsellorId);
      const user = db.users.find((u) => u.id === s.userId);
      const text = {
        active: `Session accepted. ${counsellor?.name} has joined the conversation.`,
        completed: "Session marked as completed. Thank you for taking this time.",
        declined: `${counsellor?.name} is unable to take this session. You can request another counsellor.`,
        pending: "Session moved back to pending.",
      }[status];
      db.messages.push({ id: createId("m"), sessionId, sender: "system", body: text, createdAt: new Date().toISOString() });
      const kind = status === "active" ? "session_accepted" : status === "completed" ? "session_completed" : "account_updated";
      logActivity(db, kind, `${counsellor?.name} ${status === "active" ? "accepted" : status} a session with ${user?.fullName}`, actorId);
      return s;
    });
  },
};
