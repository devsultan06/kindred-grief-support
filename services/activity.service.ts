import { updateDb } from "@/lib/storage/db";
import { createId } from "@/lib/utils/id";
import type { Activity, ActivityKind, Database } from "@/types";

export function logActivity(db: Database, kind: ActivityKind, message: string, actorId?: string) {
  const entry: Activity = { id: createId("act"), kind, message, actorId, createdAt: new Date().toISOString() };
  db.activity.unshift(entry);
  db.activity = db.activity.slice(0, 200);
  return entry;
}

export function recordActivity(kind: ActivityKind, message: string, actorId?: string) {
  return updateDb((db) => logActivity(db, kind, message, actorId));
}
