import { z } from "zod";
import { SESSION_TIME_SLOTS, SESSION_TYPES } from "@/lib/constants";
import { fromLocalDateTime } from "@/lib/utils/format";

export const CounsellorSchema = z.object({
  name: z.string().trim().min(2, "Enter a name"),
  title: z.string().trim().min(2, "Enter a professional title"),
  email: z.string().trim().email("Enter a valid email"),
  bio: z.string().trim().min(20, "Write at least a short description (20+ characters)"),
  expertise: z.string().trim().min(2, "Add at least one area of expertise"),
  languages: z.string().trim().min(2, "Add at least one language"),
  yearsExperience: z.coerce.number().int().min(0).max(60),
  availability: z.enum(["available", "limited", "away"]),
});
export type CounsellorInput = z.input<typeof CounsellorSchema>;
export type CounsellorOutput = z.output<typeof CounsellorSchema>;

export const SessionRequestSchema = z
  .object({
    type: z.enum(SESSION_TYPES),
    topic: z.string().trim().min(3, "Share a few words about what you'd like support with").max(120, "Keep it under 120 characters"),
    preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a preferred date"),
    preferredTime: z.enum(SESSION_TIME_SLOTS, { message: "Choose a time" }),
  })
  .refine((v) => fromLocalDateTime(v.preferredDate, v.preferredTime) > new Date(), { path: ["preferredDate"], message: "Choose a date and time in the future" });
export type SessionRequestInput = z.infer<typeof SessionRequestSchema>;
