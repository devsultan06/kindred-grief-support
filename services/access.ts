import type { Database, User } from "@/types";
import { ServiceError } from "./errors";

/**
 * Services re-check permissions against the stored account record rather than
 * trusting a user object passed in from the UI, which may be stale (e.g. an
 * admin changed the member's classification after they signed in).
 */
export function requireUser(db: Database, userId: string, check: (user: User) => boolean, message: string): User {
  const user = db.users.find((u) => u.id === userId);
  if (!user || !check(user)) throw new ServiceError(message, "FORBIDDEN");
  return user;
}
