import { readDb, updateDb } from "@/lib/storage/db";
import { getStoredSessionUserId } from "@/lib/auth/session";
import { createId, delay } from "@/lib/utils/id";
import type { LoginInput, RegisterOutput } from "@/lib/validations/auth";
import type { PublicUser, Role, User } from "@/types";
import { logActivity } from "./activity.service";
import { ServiceError } from "./errors";

/**
 * SIMULATED authentication. Credentials are checked against the localStorage
 * seed; establishing the session is the caller's job (AuthProvider.signIn).
 */
export function toPublicUser({ password: _password, ...user }: User): PublicUser {
  return user;
}

const PORTAL_NAMES: Record<Role, string> = { user: "the member sign-in", admin: "the admin portal", counsellor: "the counsellor portal" };

export const authService = {
  async login(input: LoginInput, expectedRole: Role): Promise<PublicUser> {
    await delay(650);
    const email = input.email.trim().toLowerCase();
    const user = readDb().users.find((u) => u.email.toLowerCase() === email);
    if (!user || user.password !== input.password) throw new ServiceError("That email and password don't match our records.");
    if (user.role !== expectedRole) throw new ServiceError(`This account can't sign in here. Please use ${PORTAL_NAMES[user.role]}.`, "FORBIDDEN");
    if (user.status !== "active") throw new ServiceError("This account has been deactivated. Please contact support.", "FORBIDDEN");
    updateDb((db) => logActivity(db, "login", `${user.fullName} signed in`, user.id));
    return toPublicUser(user);
  },

  async register(input: RegisterOutput): Promise<PublicUser> {
    await delay(800);
    return updateDb((db) => {
      if (!db.settings.allowRegistrations) throw new ServiceError("New registrations are paused right now. Please try again later.");
      const email = input.email.trim().toLowerCase();
      const username = input.username.trim();
      if (db.users.some((u) => u.email.toLowerCase() === email)) throw new ServiceError("An account with this email already exists.", "CONFLICT");
      if (db.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) throw new ServiceError("That username is taken.", "CONFLICT");
      const user: User = {
        id: createId("u"),
        fullName: input.fullName.trim(),
        username,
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
      return toPublicUser(user);
    });
  },

  /** Always resolves, so the UI never reveals whether an email is registered. */
  async requestPasswordReset(_email: string): Promise<void> {
    await delay(700);
  },

  /** The stored session's account, or null if it is missing or deactivated. */
  resolveSession(): PublicUser | null {
    const id = getStoredSessionUserId();
    if (!id) return null;
    const user = readDb().users.find((u) => u.id === id);
    return user && user.status === "active" ? toPublicUser(user) : null;
  },
};
