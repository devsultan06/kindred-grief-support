"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { Pagination } from "@/components/ui/Pagination";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { queryKeys } from "@/lib/query/keys";
import { capitalise, classificationLabel, formatDate } from "@/lib/utils/format";
import { userService, type UserListParams } from "@/services/user.service";

const selectCls = "h-10 rounded-full border border-line bg-white px-4 text-sm text-ink-soft focus:border-forest-500 focus:outline-none";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [classification, setClassification] = useState<UserListParams["classification"]>("all");
  const [status, setStatus] = useState<UserListParams["status"]>("all");
  const [page, setPage] = useState(1);
  const debounced = useDebouncedValue(search, 250);
  const params = { search: debounced, classification, status, page, pageSize: 10 };
  const { data, isLoading, isFetching } = useQuery({ queryKey: [...queryKeys.admin.users, params], queryFn: () => userService.list(params), placeholderData: keepPreviousData });

  return (
    <>
      <PageHeader eyebrow="Administration" title="Users" description="Search, filter and manage member accounts." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <label htmlFor="user-search" className="sr-only">Search users</label>
          <input id="user-search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name, email or username" className="h-10 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm focus:border-forest-500 focus:outline-none focus:ring-4 focus:ring-sage-100" />
        </div>
        <label className="sr-only" htmlFor="f-class">Classification</label>
        <select id="f-class" value={classification} onChange={(e) => { setClassification(e.target.value as UserListParams["classification"]); setPage(1); }} className={selectCls}>
          <option value="all">All classifications</option><option value="bereaved">Bereaved</option><option value="non-bereaved">Non-bereaved</option>
        </select>
        <label className="sr-only" htmlFor="f-status">Status</label>
        <select id="f-status" value={status} onChange={(e) => { setStatus(e.target.value as UserListParams["status"]); setPage(1); }} className={selectCls}>
          <option value="all">All statuses</option><option value="active">Active</option><option value="deactivated">Deactivated</option>
        </select>
      </div>

      <section className={`card overflow-hidden transition-opacity ${isFetching ? "opacity-70" : ""}`}>
        {isLoading ? <div className="space-y-2 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div> : !data?.items.length ? (
          <div className="p-5"><EmptyState icon={Users} title="No users found" description="Try adjusting your search or filters." /></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="border-b border-line bg-canvas text-xs uppercase tracking-wider text-ink-muted">
                  <tr>{["Member", "Age", "Religion", "Gender", "Classification", "Registered", "Status"].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.items.map((u) => (
                    <tr key={u.id} className="transition hover:bg-canvas">
                      <td className="px-5 py-3">
                        <Link href={`/admin/users/${u.id}`} className="flex items-center gap-3">
                          <Avatar name={u.fullName} size="sm" />
                          <span><span className="block font-medium text-ink hover:underline">{u.fullName}</span><span className="text-xs text-ink-muted">{u.email}</span></span>
                        </Link>
                      </td>
                      <td className="px-5 py-3 tabular-nums">{u.age}</td>
                      <td className="px-5 py-3">{u.religion ? capitalise(u.religion) : "—"}</td>
                      <td className="px-5 py-3">{u.gender ? capitalise(u.gender) : "—"}</td>
                      <td className="px-5 py-3"><Badge tone={u.classification === "bereaved" ? "clay" : "sage"}>{classificationLabel(u.classification)}</Badge></td>
                      <td className="px-5 py-3 text-ink-muted">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-3"><Badge tone={u.status === "active" ? "outline" : "rose"} dot>{capitalise(u.status)}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} pageCount={data.pageCount} total={data.total} onChange={setPage} />
          </>
        )}
      </section>
    </>
  );
}
