export const queryKeys = {
  session: ["session"] as const,
  counsellors: ["counsellors"] as const,
  counsellor: (id: string) => ["counsellors", id] as const,
  user: {
    sessions: (userId: string) => ["user", userId, "sessions"] as const,
    activity: (userId: string) => ["user", userId, "activity"] as const,
  },
  session_: (id: string) => ["sessions", id] as const,
  messages: (sessionId: string) => ["sessions", sessionId, "messages"] as const,
  ai: {
    conversations: (userId: string) => ["ai", userId, "conversations"] as const,
  },
  admin: {
    overview: ["admin", "overview"] as const,
    users: ["admin", "users"] as const,
    user: (id: string) => ["admin", "users", id] as const,
    sessions: ["admin", "sessions"] as const,
    settings: ["admin", "settings"] as const,
  },
  counsellorPortal: {
    sessions: (counsellorId: string) => ["counsellor", counsellorId, "sessions"] as const,
  },
} as const;
