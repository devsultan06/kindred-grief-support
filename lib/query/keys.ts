/** React Query keys. Hierarchical so a whole area can be invalidated with its prefix. */
export const queryKeys = {
  counsellors: {
    all: ["counsellors"] as const,
    list: (includeInactive: boolean) => ["counsellors", "list", { includeInactive }] as const,
    detail: (id: string) => ["counsellors", "detail", id] as const,
  },
  sessions: {
    all: ["sessions"] as const,
    forUser: (userId: string) => ["sessions", "user", userId] as const,
    forCounsellor: (counsellorId: string) => ["sessions", "counsellor", counsellorId] as const,
    everything: ["sessions", "admin"] as const,
    detail: (id: string) => ["sessions", "detail", id] as const,
    messages: (id: string) => ["sessions", "detail", id, "messages"] as const,
  },
  ai: {
    conversations: (userId: string) => ["ai", userId, "conversations"] as const,
  },
  admin: {
    overview: ["admin", "overview"] as const,
    users: ["admin", "users"] as const,
    user: (id: string) => ["admin", "users", id] as const,
    settings: ["admin", "settings"] as const,
  },
} as const;
