import { canAccessCounselling } from "@/lib/auth/permissions";
import { readDb, updateDb } from "@/lib/storage/db";
import { createId, delay } from "@/lib/utils/id";
import type { SessionRequestInput } from "@/lib/validations/counsellor";
import type { Classification, Counsellor, CounsellingMessage, CounsellingSession, Database, SessionStatus } from "@/types";
import { fromLocalDateTime } from "@/lib/utils/format";
import { requireUser } from "./access";
import { logActivity } from "./activity.service";
import { ServiceError } from "./errors";

export interface SessionWithPeople extends CounsellingSession {
  counsellor: Pick<Counsellor, "id" | "name" | "title" | "photo">;
  userName: string;
  userAge?: number;
  userClassification?: Classification;
  lastMessage?: CounsellingMessage;
}

const REMOVED_COUNSELLOR = { name: "Former counsellor", title: "No longer on Kindred", photo: "" };

/** Joins a session with the people on it. Takes the db so lists read storage once, not per row. */
function hydrate(db: Database, session: CounsellingSession): SessionWithPeople {
  const found = db.counsellors.find((c) => c.id === session.counsellorId);
  const counsellor = found ? { id: found.id, name: found.name, title: found.title, photo: found.photo } : { id: session.counsellorId, ...REMOVED_COUNSELLOR };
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

export type Viewer = { userId: string; counsellorId?: undefined } | { counsellorId: string; userId?: undefined };

const NO_COUNSELLING = "Counselling isn't available for this account.";
const newestFirst = (a: CounsellingSession, b: CounsellingSession) => b.createdAt.localeCompare(a.createdAt);

/** Valid lifecycle moves; anything else is rejected (e.g. reopening a completed session). */
const ALLOWED_TRANSITIONS: Record<SessionStatus, SessionStatus[]> = {
  pending: ["active", "declined"],
  active: ["completed"],
  completed: [],
  declined: [],
};

function assertParticipant(session: CounsellingSession, viewer: Viewer) {
  const ok = viewer.userId ? session.userId === viewer.userId : session.counsellorId === viewer.counsellorId;
  if (!ok) throw new ServiceError("You don't have access to this conversation.", "FORBIDDEN");
}

const simulatedReplies = [
  "Thank you for sharing that with me. Take your time, there's no rush here.",
  "That makes a lot of sense given everything you've described. How are you feeling as you write this?",
  "I'm hearing how much this matters to you. What would feel most helpful to focus on right now?",
  "It's completely understandable to feel that way. Would you like to explore it a little more together?",
  "You've been carrying a lot. I'm glad you're giving yourself space to talk about it.",
];

export const counsellingService = {
  async listForUser(userId: string): Promise<SessionWithPeople[]> {
    await delay(350);
    const db = readDb();
    requireUser(db, userId, canAccessCounselling, NO_COUNSELLING);
    return db.sessions.filter((s) => s.userId === userId).sort(newestFirst).map((s) => hydrate(db, s));
  },

  async listForCounsellor(counsellorId: string): Promise<SessionWithPeople[]> {
    await delay(350);
    const db = readDb();
    return db.sessions.filter((s) => s.counsellorId === counsellorId).sort(newestFirst).map((s) => hydrate(db, s));
  },

  async listAll(): Promise<SessionWithPeople[]> {
    await delay(350);
    const db = readDb();
    return db.sessions.slice().sort((a, b) => b.scheduledAt.localeCompare(a.scheduledAt)).map((s) => hydrate(db, s));
  },

  /** Fetch a session, checking that the viewer is a participant. */
  async get(sessionId: string, viewer: Viewer): Promise<SessionWithPeople> {
    await delay(250);
    const db = readDb();
    const s = db.sessions.find((x) => x.id === sessionId);
    if (!s) throw new ServiceError("This conversation could not be found.", "NOT_FOUND");
    assertParticipant(s, viewer);
    return hydrate(db, s);
  },

  async messages(sessionId: string, viewer: Viewer): Promise<CounsellingMessage[]> {
    await delay(200);
    const db = readDb();
    const s = db.sessions.find((x) => x.id === sessionId);
    if (!s) throw new ServiceError("This conversation could not be found.", "NOT_FOUND");
    assertParticipant(s, viewer);
    return db.messages.filter((msg) => msg.sessionId === sessionId);
  },

  async requestSession(userId: string, counsellorId: string, input: SessionRequestInput): Promise<CounsellingSession> {
    await delay(700);
    return updateDb((db) => {
      const user = requireUser(db, userId, canAccessCounselling, NO_COUNSELLING);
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
        scheduledAt: fromLocalDateTime(input.preferredDate, input.preferredTime).toISOString(),
        createdAt: now,
      };
      db.sessions.push(session);
      db.messages.push({ id: createId("m"), sessionId: session.id, sender: "system", body: `Session requested. ${counsellor.name} will confirm shortly (simulated).`, createdAt: now });
      logActivity(db, "session_requested", `${user.fullName} requested a ${input.type} session with ${counsellor.name}`, user.id);
      return session;
    });
  },

  async sendMessage(sessionId: string, viewer: Viewer, body: string): Promise<CounsellingMessage> {
    await delay(250);
    return updateDb((db) => {
      const s = db.sessions.find((x) => x.id === sessionId);
      if (!s) throw new ServiceError("Conversation not found", "NOT_FOUND");
      assertParticipant(s, viewer);
      const sender = viewer.userId ? "user" : "counsellor";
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
      if (!ALLOWED_TRANSITIONS[s.status].includes(status)) throw new ServiceError(`A ${s.status} session can't be marked ${status}.`);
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
