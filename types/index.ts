export type Role = "user" | "admin" | "counsellor";
export type Classification = "bereaved" | "non-bereaved";
export type Religion = "christian" | "muslim";
export type Gender = "male" | "female";
export type AccountStatus = "active" | "deactivated";

export interface User {
  id: string;
  fullName: string;
  username: string;
  email: string;
  /** Mock only. Never store plain passwords in a real system. */
  password: string;
  role: Role;
  classification?: Classification;
  religion?: Religion;
  gender?: Gender;
  age?: number;
  status: AccountStatus;
  createdAt: string;
  /** For counsellor accounts, links to the Counsellor profile. */
  counsellorId?: string;
}

export type PublicUser = Omit<User, "password">;

export type Availability = "available" | "limited" | "away";

export interface Counsellor {
  id: string;
  name: string;
  title: string;
  photo: string;
  bio: string;
  expertise: string[];
  languages: string[];
  yearsExperience: number;
  availability: Availability;
  nextSlot: string;
  active: boolean;
  email: string;
}

export type SessionStatus = "pending" | "active" | "completed" | "declined";
export type SessionType = "chat" | "voice" | "video";

export interface CounsellingSession {
  id: string;
  userId: string;
  counsellorId: string;
  status: SessionStatus;
  type: SessionType;
  topic: string;
  scheduledAt: string;
  createdAt: string;
}

export interface CounsellingMessage {
  id: string;
  sessionId: string;
  sender: "user" | "counsellor" | "system";
  body: string;
  createdAt: string;
}

export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  body: string;
  createdAt: string;
}

export interface AIConversation {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: AIMessage[];
}

export type ActivityKind =
  | "registration"
  | "login"
  | "session_requested"
  | "session_accepted"
  | "session_completed"
  | "ai_conversation"
  | "account_updated"
  | "counsellor_updated"
  | "safety_redirect";

export interface Activity {
  id: string;
  kind: ActivityKind;
  actorId?: string;
  message: string;
  createdAt: string;
}

export interface UserPermissions {
  canAccessAI: boolean;
  canAccessCounselling: boolean;
  canManageProfile: boolean;
}

export interface AppSettings {
  platformName: string;
  supportEmail: string;
  allowRegistrations: boolean;
  aiCompanionEnabled: boolean;
  counsellorAutoAssign: boolean;
}

export interface Database {
  version: number;
  users: User[];
  counsellors: Counsellor[];
  sessions: CounsellingSession[];
  messages: CounsellingMessage[];
  aiConversations: AIConversation[];
  activity: Activity[];
  settings: AppSettings;
}
