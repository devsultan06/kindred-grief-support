"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AdminOverview } from "@/services/analytics.service";

const tooltipStyle = { borderRadius: 12, border: "1px solid #E7E1D6", fontSize: 13, boxShadow: "0 8px 24px -12px rgba(35,38,42,.15)" };

export function RegistrationsChart({ data }: { data: AdminOverview["registrationsByMonth"] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} barGap={4} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#EFEAE1" />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#767B80", fontSize: 12 }} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#767B80", fontSize: 12 }} />
        <Tooltip cursor={{ fill: "#F4EEE4" }} contentStyle={tooltipStyle} />
        <Bar dataKey="nonBereaved" name="Non-bereaved" fill="#3D5A3D" radius={[6, 6, 0, 0]} maxBarSize={22} />
        <Bar dataKey="bereaved" name="Bereaved" fill="#ADBEA0" radius={[6, 6, 0, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}

const statusColors: Record<string, string> = { pending: "#B5774F", active: "#3D5A3D", completed: "#ADBEA0", declined: "#D9CDB9" };

export function SessionStatusChart({ data }: { data: AdminOverview["sessionsByStatus"] }) {
  const total = data.reduce((n, d) => n + d.count, 0);
  return (
    <div className="flex items-center gap-6">
      <div className="relative h-40 w-40 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="count" nameKey="status" innerRadius={52} outerRadius={72} paddingAngle={2} stroke="none">
              {data.map((d) => <Cell key={d.status} fill={statusColors[d.status]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-serif text-3xl text-forest-900">{total}</span>
          <span className="text-xs text-ink-muted">sessions</span>
        </div>
      </div>
      <ul className="flex-1 space-y-2.5 text-sm">
        {data.map((d) => (
          <li key={d.status} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 capitalize text-ink-soft"><span className="h-2.5 w-2.5 rounded-full" style={{ background: statusColors[d.status] }} />{d.status}</span>
            <span className="font-medium tabular-nums text-ink">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
