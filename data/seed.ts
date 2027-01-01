import type { Activity, AIConversation, CounsellingMessage, CounsellingSession, Database, User } from "@/types";
import { seedCounsellors } from "./counsellors";

/** Bump when the seed or schema changes so existing browsers reseed. */
export const DB_VERSION = 2;

const DAY = 86_400_000;
const ago = (days: number, hours = 0) => new Date(Date.now() - days * DAY - hours * 3_600_000).toISOString();
const ahead = (days: number, hours = 0) => new Date(Date.now() + days * DAY + hours * 3_600_000).toISOString();

const demoUsers: User[] = [
  {
    id: "u_demo",
    fullName: "Tolu Adebayo",
    username: "tolu",
    email: "user@example.com",
    password: "User123!",
    role: "user",
    classification: "non-bereaved",
    religion: "christian",
    gender: "female",
    age: 29,
    status: "active",
    createdAt: ago(42),
  },
  {
    id: "u_bereaved",
    fullName: "Ibrahim Musa",
    username: "ibrahim",
    email: "bereaved@example.com",
    password: "Bereaved123!",
    role: "user",
    classification: "bereaved",
    religion: "muslim",
    gender: "male",
    age: 41,
    status: "active",
    createdAt: ago(18),
  },
  {
    id: "u_admin",
    fullName: "Ada Nwosu",
    username: "admin",
    email: "admin@example.com",
    password: "Admin123!",
    role: "admin",
    status: "active",
    createdAt: ago(120),
  },
  {
    id: "u_counsellor",
    fullName: "Dr. Amara Okafor",
    username: "amara",
    email: "counsellor@example.com",
    password: "Counsellor123!",
    role: "counsellor",
    counsellorId: "c_amara",
    status: "active",
    createdAt: ago(110),
  },
];

const names: [string, "male" | "female", "christian" | "muslim"][] = [
  ["Chidinma Eze", "female", "christian"], ["Abdullahi Sani", "male", "muslim"], ["Grace Oyelaran", "female", "christian"],
  ["Emeka Obi", "male", "christian"], ["Aisha Lawal", "female", "muslim"], ["Kunle Ajayi", "male", "christian"],
  ["Zainab Umar", "female", "muslim"], ["Tunde Bakare", "male", "christian"], ["Ngozi Chukwu", "female", "christian"],
  ["Musa Danjuma", "male", "muslim"], ["Funmi Alabi", "female", "christian"], ["Hauwa Bello", "female", "muslim"],
  ["Segun Oladipo", "male", "christian"], ["Maryam Yusuf", "female", "muslim"], ["Ifeanyi Nnaji", "male", "christian"],
  ["Halima Garba", "female", "muslim"], ["Bisi Adeleke", "female", "christian"], ["Sadiq Aliyu", "male", "muslim"],
  ["Ruth Akande", "female", "christian"], ["Yakubu Idris", "male", "muslim"], ["Esther Ogun", "female", "christian"],
  ["Khadija Ahmed", "female", "muslim"], ["Victor Eke", "male", "christian"], ["Bilal Hassan", "male", "muslim"],
  ["Precious Udo", "female", "christian"], ["Nafisa Salihu", "female", "muslim"], ["Daniel Ojo", "male", "christian"],
  ["Umar Farouk", "male", "muslim"], ["Joy Nwachukwu", "female", "christian"], ["Rukayat Balogun", "female", "muslim"],
];

const generatedUsers: User[] = names.map(([fullName, gender, religion], i) => {
  const username = fullName.toLowerCase().replace(/[^a-z]+/g, ".");
  return {
    id: `u_${String(i + 1).padStart(3, "0")}`,
    fullName,
    username,
    email: `${username}@mail.example`,
    password: "Password123!",
    role: "user",
    classification: i % 3 === 0 ? "bereaved" : "non-bereaved",
    religion,
    gender,
    age: 19 + ((i * 7) % 46),
    status: i % 11 === 5 ? "deactivated" : "active",
    createdAt: ago(Math.floor((i * 97) % 170), i % 12),
  };
});

const sessions: CounsellingSession[] = [
  { id: "s_001", userId: "u_demo", counsellorId: "c_samuel", status: "active", type: "chat", topic: "Work stress and sleep", scheduledAt: ago(3), createdAt: ago(4) },
  { id: "s_002", userId: "u_demo", counsellorId: "c_amara", status: "completed", type: "video", topic: "Managing anxiety", scheduledAt: ago(21), createdAt: ago(23) },
  { id: "s_003", userId: "u_bereaved", counsellorId: "c_amara", status: "active", type: "chat", topic: "Loss of my father", scheduledAt: ago(2), createdAt: ago(3) },
  { id: "s_004", userId: "u_bereaved", counsellorId: "c_fatima", status: "pending", type: "voice", topic: "Faith and grief", scheduledAt: ahead(2, 4), createdAt: ago(0, 5) },
  { id: "s_005", userId: "u_001", counsellorId: "c_amara", status: "pending", type: "chat", topic: "First anniversary of a loss", scheduledAt: ahead(1, 2), createdAt: ago(0, 3) },
  { id: "s_006", userId: "u_004", counsellorId: "c_amara", status: "completed", type: "video", topic: "Supporting my children", scheduledAt: ago(9), createdAt: ago(11) },
  { id: "s_007", userId: "u_007", counsellorId: "c_daniel", status: "active", type: "chat", topic: "Sudden loss of a sibling", scheduledAt: ago(1), createdAt: ago(2) },
  { id: "s_008", userId: "u_002", counsellorId: "c_samuel", status: "completed", type: "chat", topic: "Burnout", scheduledAt: ago(14), createdAt: ago(16) },
  { id: "s_009", userId: "u_010", counsellorId: "c_grace", status: "declined", type: "video", topic: "Loneliness", scheduledAt: ago(6), createdAt: ago(8) },
  { id: "s_010", userId: "u_013", counsellorId: "c_yusuf", status: "pending", type: "chat", topic: "Low mood", scheduledAt: ahead(3), createdAt: ago(1) },
  { id: "s_011", userId: "u_016", counsellorId: "c_fatima", status: "active", type: "voice", topic: "Grieving my mother", scheduledAt: ago(2), createdAt: ago(4) },
  { id: "s_012", userId: "u_019", counsellorId: "c_amara", status: "completed", type: "chat", topic: "Life transition", scheduledAt: ago(30), createdAt: ago(33) },
  { id: "s_013", userId: "u_022", counsellorId: "c_daniel", status: "completed", type: "video", topic: "Family bereavement", scheduledAt: ago(40), createdAt: ago(42) },
  { id: "s_014", userId: "u_025", counsellorId: "c_samuel", status: "active", type: "chat", topic: "Relationship strain", scheduledAt: ago(1), createdAt: ago(1, 6) },
  { id: "s_015", userId: "u_028", counsellorId: "c_yusuf", status: "completed", type: "chat", topic: "Exam pressure", scheduledAt: ago(55), createdAt: ago(57) },
];

const m = (id: string, sessionId: string, sender: CounsellingMessage["sender"], body: string, createdAt: string): CounsellingMessage => ({ id, sessionId, sender, body, createdAt });

const messages: CounsellingMessage[] = [
  m("m1", "s_001", "system", "Session started. Your counsellor has joined the conversation.", ago(3, 2)),
  m("m2", "s_001", "counsellor", "Hi Tolu, thank you for reaching out. How have the last few nights been for you?", ago(3, 2)),
  m("m3", "s_001", "user", "Honestly not great. I keep replaying work conversations when I try to sleep.", ago(3, 1)),
  m("m4", "s_001", "counsellor", "That sounds exhausting. Many people find their mind gets loudest once the day goes quiet. Would it help if we looked at a short wind-down routine together?", ago(3, 1)),
  m("m5", "s_001", "user", "Yes, I'd like that.", ago(3, 0)),
  m("m6", "s_002", "system", "Video session completed. Notes are kept private to your counsellor.", ago(21)),
  m("m7", "s_003", "system", "Session started. Dr. Amara Okafor has joined the conversation.", ago(2, 3)),
  m("m8", "s_003", "counsellor", "Ibrahim, I'm so sorry about your father. There's no right way to feel right now. Would you like to tell me a little about him?", ago(2, 3)),
  m("m9", "s_003", "user", "He was the one everyone called when something went wrong. The house feels very quiet now.", ago(2, 2)),
  m("m10", "s_003", "counsellor", "It sounds like he held a lot of people together. That quiet you describe is something many people notice. We can go at whatever pace feels right for you.", ago(2, 2)),
  m("m11", "s_007", "counsellor", "I'm here whenever you're ready to talk.", ago(1, 2)),
  m("m12", "s_011", "counsellor", "Thank you for sharing the photo of your mother. She had a beautiful smile.", ago(2)),
  m("m13", "s_014", "user", "We had another argument last night.", ago(1, 3)),
];

const aiConversations: AIConversation[] = [
  {
    id: "ai_001",
    userId: "u_demo",
    title: "Feeling overwhelmed at work",
    createdAt: ago(2),
    updatedAt: ago(2),
    messages: [
      { id: "a1", role: "user", body: "I've been feeling really overwhelmed with work lately.", createdAt: ago(2, 1) },
      { id: "a2", role: "assistant", body: "That sounds like a lot to carry. When you say overwhelmed, is it the amount of work, the pace, or something about how it's affecting the rest of your life?", createdAt: ago(2, 1) },
      { id: "a3", role: "user", body: "Mostly the pace. I never feel finished.", createdAt: ago(2) },
      { id: "a4", role: "assistant", body: "Never feeling finished can quietly wear you down. It might help to name one small thing each day that counts as 'done enough'. Would you like to try that together?", createdAt: ago(2) },
    ],
  },
  {
    id: "ai_002",
    userId: "u_demo",
    title: "Sunday evening reflections",
    createdAt: ago(6),
    updatedAt: ago(6),
    messages: [
      { id: "b1", role: "user", body: "Sundays always make me a bit anxious.", createdAt: ago(6) },
      { id: "b2", role: "assistant", body: "Lots of people notice that shift on Sunday evenings. What tends to come up for you as the weekend ends?", createdAt: ago(6) },
    ],
  },
];

const activity: Activity[] = [
  { id: "act1", kind: "session_requested", actorId: "u_bereaved", message: "Ibrahim Musa requested a voice session with Fatima Bello", createdAt: ago(0, 5) },
  { id: "act2", kind: "session_requested", actorId: "u_001", message: "Chidinma Eze requested a chat session with Dr. Amara Okafor", createdAt: ago(0, 3) },
  { id: "act3", kind: "registration", actorId: "u_013", message: "Segun Oladipo created an account", createdAt: ago(1, 2) },
  { id: "act4", kind: "session_accepted", actorId: "c_samuel", message: "Samuel Adeyemi accepted a session with Victor Eke", createdAt: ago(1, 6) },
  { id: "act5", kind: "safety_redirect", actorId: "u_bereaved", message: "A bereaved user was redirected from the AI companion to support options", createdAt: ago(2) },
  { id: "act6", kind: "ai_conversation", actorId: "u_demo", message: "Tolu Adebayo started an AI companion conversation", createdAt: ago(2, 1) },
  { id: "act7", kind: "session_completed", actorId: "c_amara", message: "Dr. Amara Okafor completed a session with Emeka Obi", createdAt: ago(9) },
  { id: "act8", kind: "counsellor_updated", actorId: "u_admin", message: "Grace Whitfield's availability was set to away", createdAt: ago(10) },
];

export function createSeedDatabase(): Database {
  return {
    version: DB_VERSION,
    users: [...demoUsers, ...generatedUsers],
    counsellors: seedCounsellors,
    sessions,
    messages,
    aiConversations,
    activity,
    settings: {
      supportEmail: "support@kindred.example",
      allowRegistrations: true,
      aiCompanionEnabled: true,
    },
  };
}
