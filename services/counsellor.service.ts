import { readDb, updateDb } from "@/lib/storage/db";
import { createId, delay } from "@/lib/utils/id";
import type { CounsellorOutput } from "@/lib/validations/counsellor";
import type { Availability, Counsellor } from "@/types";
import { logActivity } from "./activity.service";
import { ServiceError } from "./errors";

const PLACEHOLDER_PHOTO = "";

function fromInput(input: CounsellorOutput) {
  return {
    name: input.name,
    title: input.title,
    email: input.email,
    bio: input.bio,
    expertise: input.expertise.split(",").map((s) => s.trim()).filter(Boolean),
    languages: input.languages.split(",").map((s) => s.trim()).filter(Boolean),
    yearsExperience: input.yearsExperience,
    availability: input.availability,
  };
}

export const counsellorService = {
  async list(opts: { includeInactive?: boolean } = {}): Promise<Counsellor[]> {
    await delay(350);
    const all = readDb().counsellors;
    return opts.includeInactive ? all : all.filter((c) => c.active);
  },

  async get(id: string): Promise<Counsellor> {
    await delay(200);
    const c = readDb().counsellors.find((x) => x.id === id);
    if (!c) throw new ServiceError("Counsellor not found", "NOT_FOUND");
    return c;
  },

  async create(input: CounsellorOutput, adminId: string): Promise<Counsellor> {
    await delay(500);
    return updateDb((db) => {
      const counsellor: Counsellor = { id: createId("c"), photo: PLACEHOLDER_PHOTO, nextSlot: "To be scheduled", active: true, ...fromInput(input) };
      db.counsellors.push(counsellor);
      logActivity(db, "counsellor_updated", `Added counsellor ${counsellor.name}`, adminId);
      return counsellor;
    });
  },

  async update(id: string, input: CounsellorOutput, adminId: string): Promise<Counsellor> {
    await delay(450);
    return updateDb((db) => {
      const c = db.counsellors.find((x) => x.id === id);
      if (!c) throw new ServiceError("Counsellor not found", "NOT_FOUND");
      Object.assign(c, fromInput(input));
      logActivity(db, "counsellor_updated", `Updated ${c.name}'s profile`, adminId);
      return c;
    });
  },

  async setActive(id: string, active: boolean, adminId: string) {
    await delay(350);
    return updateDb((db) => {
      const c = db.counsellors.find((x) => x.id === id);
      if (!c) throw new ServiceError("Counsellor not found", "NOT_FOUND");
      c.active = active;
      logActivity(db, "counsellor_updated", `${active ? "Activated" : "Deactivated"} ${c.name}`, adminId);
      return c;
    });
  },

  async setAvailability(id: string, availability: Availability, actorId: string) {
    await delay(300);
    return updateDb((db) => {
      const c = db.counsellors.find((x) => x.id === id);
      if (!c) throw new ServiceError("Counsellor not found", "NOT_FOUND");
      c.availability = availability;
      logActivity(db, "counsellor_updated", `${c.name}'s availability was set to ${availability}`, actorId);
      return c;
    });
  },
};
