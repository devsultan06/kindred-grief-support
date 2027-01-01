"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Stethoscope } from "lucide-react";
import { CounsellorFormModal } from "@/components/admin/CounsellorFormModal";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { AvailabilityBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Alert, EmptyState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { FilterSelect, SearchInput } from "@/components/ui/Filters";
import { TablePagination } from "@/components/ui/Pagination";
import { Table, TableCard, TBody, Td, Th, THead, Tr } from "@/components/ui/Table";
import { Switch } from "@/components/ui/Toggle";
import { useCounsellors } from "@/lib/hooks/useCounsellors";
import { paginate } from "@/lib/pagination";
import { queryKeys } from "@/lib/query/keys";
import type { CounsellorOutput } from "@/lib/validations/counsellor";
import { counsellorService } from "@/services/counsellor.service";
import type { Availability, Counsellor } from "@/types";

export default function AdminCounsellorsPage() {
  const admin = useRequiredUser();
  const qc = useQueryClient();
  const { data, isLoading } = useCounsellors({ includeInactive: true });
  const [modal, setModal] = useState<{ open: boolean; counsellor: Counsellor | null }>({ open: false, counsellor: null });
  const [flash, setFlash] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [availability, setAvailability] = useState<Availability | "all">("all");
  const [page, setPage] = useState(1);
  const invalidate = () => { qc.invalidateQueries({ queryKey: queryKeys.counsellors.all }); qc.invalidateQueries({ queryKey: queryKeys.admin.overview }); };

  const save = useMutation({
    mutationFn: (v: CounsellorOutput) => (modal.counsellor ? counsellorService.update(modal.counsellor.id, v, admin.id) : counsellorService.create(v, admin.id)),
    onSuccess: (c) => { invalidate(); setFlash(`${c.name} was ${modal.counsellor ? "updated" : "added"}.`); setModal({ open: false, counsellor: null }); },
  });
  const toggle = useMutation({
    mutationFn: (c: Counsellor) => counsellorService.setActive(c.id, !c.active, admin.id),
    onSuccess: (c) => { invalidate(); setFlash(`${c.name} is now ${c.active ? "active" : "inactive"}.`); },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data ?? []).filter((c) => (availability === "all" || c.availability === availability) && (!q || `${c.name} ${c.title} ${c.email} ${c.expertise.join(" ")}`.toLowerCase().includes(q)));
  }, [data, search, availability]);
  const { items, pagination } = paginate(filtered, page, 10);
  const openModal = (counsellor: Counsellor | null) => { save.reset(); setModal({ open: true, counsellor }); };

  return (
    <>
      <PageHeader eyebrow="Administration" title="Counsellors" description="Manage the counsellor directory that members see." actions={<Button onClick={() => openModal(null)}><Plus className="h-4 w-4" />Add counsellor</Button>} />
      {flash && <Alert tone="success" className="mb-5">{flash}</Alert>}
      <TableCard
        title="Counsellor directory"
        description={`${filtered.length} counsellors`}
        toolbar={
          <>
            <SearchInput id="c-search" value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, title or expertise" />
            <FilterSelect id="c-avail" label="Availability" value={availability} onChange={(v) => { setAvailability(v); setPage(1); }} options={[{ value: "all", label: "All availability" }, { value: "available", label: "Available" }, { value: "limited", label: "Limited" }, { value: "away", label: "Away" }]} />
          </>
        }
      >
        {isLoading ? (
          <div className="space-y-2 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : items.length === 0 ? (
          <div className="p-5"><EmptyState icon={Stethoscope} title="No counsellors found" description="Try a different search, or add a counsellor." /></div>
        ) : (
          <>
            <Table minWidth="min-w-[960px]">
              <THead>
                <Th>Counsellor</Th><Th>Expertise</Th><Th>Experience</Th><Th>Availability</Th><Th>Next slot</Th><Th>Active</Th><Th className="text-right"><span className="sr-only">Actions</span></Th>
              </THead>
              <TBody>
                {items.map((c) => (
                  <Tr key={c.id} className={c.active ? "" : "opacity-60"}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={c.name} src={c.photo || undefined} size="sm" />
                        <span><span className="block font-medium text-ink">{c.name}</span><span className="text-xs text-ink-muted">{c.title}</span></span>
                      </div>
                    </Td>
                    <Td className="max-w-[240px] truncate">{c.expertise.join(", ")}</Td>
                    <Td className="tabular-nums">{c.yearsExperience} yrs</Td>
                    <Td><AvailabilityBadge availability={c.availability} /></Td>
                    <Td className="text-ink-muted">{c.nextSlot}</Td>
                    <Td><Switch checked={c.active} onChange={() => toggle.mutate(c)} label={`${c.active ? "Deactivate" : "Activate"} ${c.name}`} disabled={toggle.isPending} /></Td>
                    <Td className="text-right"><Button size="sm" variant="ghost" onClick={() => openModal(c)}><Pencil className="h-3.5 w-3.5" />Edit</Button></Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
            <TablePagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </TableCard>
      <CounsellorFormModal open={modal.open} counsellor={modal.counsellor} onClose={() => setModal({ open: false, counsellor: null })} onSubmit={(v) => save.mutate(v)} saving={save.isPending} error={save.error?.message} />
    </>
  );
}
