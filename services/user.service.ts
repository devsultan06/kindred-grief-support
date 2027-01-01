import { readDb, updateDb } from "@/lib/storage/db";
import { delay } from "@/lib/utils/id";
import { paginate, type PaginatedListResult } from "@/lib/pagination";
import type { AdminUserOutput, ProfileOutput } from "@/lib/validations/auth";
import type { AccountStatus, Activity, Classification, CounsellingSession, Database, PublicUser } from "@/types";
import { logActivity } from "./activity.service";
import { toPublicUser } from "./auth.service";
import { ServiceError } from "./errors";

export interface UserListParams {
  search?: string;
  classification?: Classification | "all";
  status?: AccountStatus | "all";
  page?: number;
  pageSize?: number;
}


function findMember(db: Database, id: string) {
  const user = db.users.find((u) => u.id === id && u.role === "user");
  if (!user) throw new ServiceError("User not found", "NOT_FOUND");
  return user;
}

export const userService = {
  async updateProfile(userId: string, input: ProfileOutput): Promise<PublicUser> {
    await delay(600);
    return updateDb((db) => {
      const user = findMember(db, userId);
      const email = input.email.toLowerCase();
      if (db.users.some((u) => u.id !== userId && u.email.toLowerCase() === email)) throw new ServiceError("That email is used by another account.", "CONFLICT");
      if (db.users.some((u) => u.id !== userId && u.username.toLowerCase() === input.username.toLowerCase())) throw new ServiceError("That username is taken.", "CONFLICT");
      // Classification and role are intentionally NOT editable by the member.
      Object.assign(user, { fullName: input.fullName, username: input.username, email, age: input.age, religion: input.religion, gender: input.gender });
      logActivity(db, "account_updated", `${user.fullName} updated their profile`, user.id);
      return toPublicUser(user);
    });
  },

  async list(params: UserListParams = {}): Promise<PaginatedListResult<PublicUser>> {
    await delay(350);
    const { search = "", classification = "all", status = "all", page = 1, pageSize = 10 } = params;
    const q = search.trim().toLowerCase();
    const filtered = readDb()
      .users.filter((u) => u.role === "user")
      .filter((u) => (classification === "all" ? true : u.classification === classification))
      .filter((u) => (status === "all" ? true : u.status === status))
      .filter((u) => !q || [u.fullName, u.email, u.username].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toPublicUser);
    return paginate(filtered, page, pageSize);
  },

  async getDetail(id: string): Promise<{ user: PublicUser; sessions: CounsellingSession[]; activity: Activity[]; aiConversationCount: number }> {
    await delay(300);
    const db = readDb();
    const user = findMember(db, id);
    return {
      user: toPublicUser(user),
      sessions: db.sessions.filter((s) => s.userId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      activity: db.activity.filter((a) => a.actorId === id),
      aiConversationCount: db.aiConversations.filter((c) => c.userId === id).length,
    };
  },

  async adminUpdate(id: string, input: AdminUserOutput, adminId: string): Promise<PublicUser> {
    await delay(450);
    return updateDb((db) => {
      const user = findMember(db, id);
      const email = input.email.toLowerCase();
      if (db.users.some((u) => u.id !== id && u.email.toLowerCase() === email)) throw new ServiceError("That email is used by another account.", "CONFLICT");
      const classificationChanged = user.classification !== input.classification;
      Object.assign(user, { ...input, email });
      logActivity(db, "account_updated", `Updated ${user.fullName}'s details${classificationChanged ? ` (classification set to ${input.classification})` : ""}`, adminId);
      return toPublicUser(user);
    });
  },

  async setStatus(id: string, status: AccountStatus, adminId: string): Promise<PublicUser> {
    await delay(400);
    return updateDb((db) => {
      const user = findMember(db, id);
      user.status = status;
      logActivity(db, "account_updated", `${status === "active" ? "Activated" : "Deactivated"} ${user.fullName}'s account`, adminId);
      return toPublicUser(user);
    });
  },
};
