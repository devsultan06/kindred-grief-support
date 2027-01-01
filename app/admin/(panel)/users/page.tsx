"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ChevronRight, Users } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { FilterSelect, SearchInput } from "@/components/ui/Filters";
import { TablePagination } from "@/components/ui/Pagination";
import { Table, TableCard, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";
import { queryKeys } from "@/lib/query/keys";
import { capitalise, classificationLabel, formatDate } from "@/lib/utils/format";
import { userService, type UserListParams } from "@/services/user.service";

type ClassFilter = NonNullable<UserListParams["classification"]>;
type StatusFilter = NonNullable<UserListParams["status"]>;

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [classification, setClassification] = useState<ClassFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const debounced = useDebouncedValue(search, 250);
  const params = { search: debounced, classification, status, page, pageSize: 10 };
  const { data, isLoading, isFetching } = useQuery({ queryKey: [...queryKeys.admin.users, params], queryFn: () => userService.list(params), placeholderData: keepPreviousData });

  return (
    <>
      <PageHeader eyebrow="Administration" title="Users" description="Search, filter and manage member accounts." />
      <TableCard
        title="All members"
        description={data ? `${data.pagination.total} matching accounts` : undefined}
        toolbar={
          <>
            <SearchInput id="user-search" value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, email or username" />
            <FilterSelect id="f-class" label="Classification" value={classification} onChange={(v) => { setClassification(v); setPage(1); }} options={[{ value: "all", label: "All classifications" }, { value: "bereaved", label: "Bereaved" }, { value: "non-bereaved", label: "Non-bereaved" }]} />
            <FilterSelect id="f-status" label="Status" value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "deactivated", label: "Deactivated" }]} />
          </>
        }
      >
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : !data?.items.length ? (
          <div className="p-5"><EmptyState icon={Users} title="No users found" description="Try adjusting your search or filters." /></div>
        ) : (
          <div className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
            <Table minWidth="min-w-[900px]">
              <THead>
                <Th>Member</Th><Th>Age</Th><Th>Religion</Th><Th>Gender</Th><Th>Classification</Th><Th>Registered</Th><Th>Status</Th><Th className="text-right"><span className="sr-only">Actions</span></Th>
              </THead>
              <TBody>
                {data.items.map((u) => (
                  <Tr key={u.id}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={u.fullName} size="sm" />
                        <span><span className="block font-medium text-ink">{u.fullName}</span><span className="text-xs text-ink-muted">{u.email}</span></span>
                      </div>
                    </Td>
                    <Td className="tabular-nums">{u.age}</Td>
                    <Td>{u.religion ? capitalise(u.religion) : "—"}</Td>
                    <Td>{u.gender ? capitalise(u.gender) : "—"}</Td>
                    <Td><Badge tone={u.classification === "bereaved" ? "clay" : "sage"}>{classificationLabel(u.classification)}</Badge></Td>
                    <Td className="text-ink-muted">{formatDate(u.createdAt)}</Td>
                    <Td><Badge tone={u.status === "active" ? "outline" : "rose"} dot>{capitalise(u.status)}</Badge></Td>
                    <Td className="text-right">
                      <Link href={`/admin/users/${u.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-forest-700 hover:underline">View<ChevronRight className="h-3.5 w-3.5" /></Link>
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
            <TablePagination pagination={data.pagination} onPageChange={setPage} disabled={isFetching} />
          </div>
        )}
      </TableCard>
    </>
  );
}
