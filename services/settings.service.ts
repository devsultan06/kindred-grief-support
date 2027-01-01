import { readDb, resetDb, updateDb } from "@/lib/storage/db";
import { delay } from "@/lib/utils/id";
import type { AppSettings } from "@/types";

export const settingsService = {
  async get(): Promise<AppSettings> {
    await delay(200);
    return readDb().settings;
  },
  async update(patch: Partial<AppSettings>): Promise<AppSettings> {
    await delay(450);
    return updateDb((db) => {
      db.settings = { ...db.settings, ...patch };
      return db.settings;
    });
  },
  async resetDemoData() {
    await delay(500);
    resetDb();
  },
};
