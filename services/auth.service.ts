import { readDb, updateDb } from "@/lib/storage/db";
import { clearSession, getStoredSessionUserId, persistSession } from "@/lib/auth/session";
import { createId, delay } from "@/lib/utils/id";
import type { LoginInput, RegisterOutput } from "@/lib/validations/auth";
import type { PublicUser, Role, User } from "@/types";
import { logActivity } from "./activity.service";
import { ServiceError } from "./errors";

/** SIMULATED authentication service. See lib/auth/session.ts for caveats. */
export function toPublicUser(user: User): PublicUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...rest } = user;
  return rest;
}

export const authService = {
  async login(input: LoginInput, expectedRole: Role): Promise<PublicUser> {
    await delay(650);
    const email = input.email.trim().toLowerCase();
    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || user.password !== input.password) throw new ServiceError("That email and password don't match our records.");
    if (user.role !== expectedRole) {
      const where = { user: "the member sign-in", admin: "the admin portal", counsellor: "the counsellor portal" }[user.role];
      throw new ServiceError(`This account can't sign in here. Please use ${where}.`, "FORBIDDEN");
    }
    if (user.status !== "active") throw new ServiceError("This account has been deactivated. Please contact support.", "FORBIDDEN");
    const publicUser = toPublicUser(user);
    persistSession(publicUser);
    updateDb((d) => logActivity(d, "login", `${user.fullName} signed in`, user.id));
    return publicUser;
  },

  async register(input: RegisterOutput): Promise<PublicUser> {
    await delay(800);
    return updateDb((db) => {
      if (!db.settings.allowRegistrations) throw new ServiceError("New registrations are paused right now.");
      const email = input.email.trim().toLowerCase();
      if (db.users.some((u) => u.email.toLowerCase() === email)) throw new ServiceError("An account with this email already exists.", "CONFLICT");
      if (db.users.some((u) => u.username.toLowerCase() === input.username.toLowerCase())) throw new ServiceError("That username is taken.", "CONFLICT");
      const user: User = {
        id: createId("u"),
        fullName: input.fullName.trim(),
        username: input.username.trim(),
        email,
        password: input.password,
        role: "user", // self-registration can only ever create member accounts
        classification: input.classification,
        religion: input.religion,
        gender: input.gender,
        age: input.age,
        status: "active",
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      logActivity(db, "registration", `${user.fullName} created an account`, user.id);
      const publicUser = toPublicUser(user);
      persistSession(publicUser);
      return publicUser;
    });
  },

  async requestPasswordReset(email: string): Promise<void> {
    await delay(700);
    // Always resolve so the UI never reveals whether an email is registered.
    void email;
  },

  /** Resolve the current session from storage, re-checking the stored record. */
  getCurrentUser(): PublicUser | null {
    const id = getStoredSessionUserId();
    if (!id) return null;
    const user = readDb().users.find((u) => u.id === id);
    if (!user || user.status !== "active") {
      clearSession();
      return null;
    }
    persistSession(toPublicUser(user)); // keep edge cookie in sync with the record
    return toPublicUser(user);
  },

  logout() {
    clearSession();
  },
};
