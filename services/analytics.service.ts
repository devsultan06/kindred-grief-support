import { readDb } from "@/lib/storage/db";
import { delay } from "@/lib/utils/id";
import type { Activity, PublicUser, SessionStatus } from "@/types";
import { toPublicUser } from "./auth.service";

export interface AdminOverview {
  totals: { users: number; bereaved: number; nonBereaved: number; counsellors: number; sessions: number; activeSessions: number; pending: number };
  registrationsByMonth: { month: string; bereaved: number; nonBereaved: number }[];
  sessionsByStatus: { status: SessionStatus; count: number }[];
  recentRegistrations: PublicUser[];
  recentActivity: Activity[];
}

export const analyticsService = {
  async overview(): Promise<AdminOverview> {
    await delay(450);
    const db = readDb();
    const members = db.users.filter((u) => u.role === "user");
    const months: AdminOverview["registrationsByMonth"] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const inMonth = members.filter((u) => {
        const c = new Date(u.createdAt);
        return c.getFullYear() === d.getFullYear() && c.getMonth() === d.getMonth();
      });
      months.push({
        month: d.toLocaleDateString("en-GB", { month: "short" }),
        bereaved: inMonth.filter((u) => u.classification === "bereaved").length,
        nonBereaved: inMonth.filter((u) => u.classification === "non-bereaved").length,
      });
    }
    const statuses: SessionStatus[] = ["pending", "active", "completed", "declined"];
    return {
      totals: {
        users: members.length,
        bereaved: members.filter((u) => u.classification === "bereaved").length,
        nonBereaved: members.filter((u) => u.classification === "non-bereaved").length,
        counsellors: db.counsellors.filter((c) => c.active).length,
        sessions: db.sessions.length,
        activeSessions: db.sessions.filter((s) => s.status === "active").length,
        pending: db.sessions.filter((s) => s.status === "pending").length,
      },
      registrationsByMonth: months,
      sessionsByStatus: statuses.map((status) => ({ status, count: db.sessions.filter((s) => s.status === status).length })),
      recentRegistrations: members.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5).map(toPublicUser),
      recentActivity: db.activity.slice(0, 8),
    };
  },
};
