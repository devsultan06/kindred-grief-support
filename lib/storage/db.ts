import { createSeedDatabase, DB_VERSION } from "@/data/seed";
import type { Database } from "@/types";

/**
 * A tiny localStorage-backed "database" used by every mock service.
 * It seeds itself on first use and can be reset from the admin settings page.
 */
const STORAGE_KEY = "kindred.db";
let memoryDb: Database | null = null;

function isBrowser() {
  return typeof window !== "undefined";
}

export function readDb(): Database {
  if (!isBrowser()) return memoryDb ?? (memoryDb = createSeedDatabase());
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Database;
      if (parsed.version === DB_VERSION) return parsed;
    }
  } catch {
    /* fall through to reseed */
  }
  const fresh = createSeedDatabase();
  writeDb(fresh);
  return fresh;
}

export function writeDb(db: Database) {
  memoryDb = db;
  if (isBrowser()) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

/** Read, mutate and persist in one step. */
export function updateDb<T>(mutator: (db: Database) => T): T {
  const db = readDb();
  const result = mutator(db);
  writeDb(db);
  return result;
}

export function resetDb() {
  writeDb(createSeedDatabase());
}
