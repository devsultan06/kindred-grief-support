import { z } from "zod";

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

export const SessionRequestSchema = z.object({
  type: z.enum(["chat", "voice", "video"]),
  topic: z.string().trim().min(3, "Share a few words about what you'd like support with").max(120),
  preferredDate: z.string().min(1, "Choose a preferred date"),
});
export type SessionRequestInput = z.infer<typeof SessionRequestSchema>;
