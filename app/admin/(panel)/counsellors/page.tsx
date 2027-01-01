"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { CounsellorFormModal } from "@/components/admin/CounsellorFormModal";
import { useRequiredUser } from "@/components/providers/AuthProvider";
import { Avatar } from "@/components/ui/Avatar";
import { AvailabilityBadge, Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Alert, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { Toggle } from "@/components/ui/Toggle";
import { useCounsellors } from "@/lib/hooks/useData";
import { queryKeys } from "@/lib/query/keys";
import type { CounsellorOutput } from "@/lib/validations/counsellor";
import { counsellorService } from "@/services/counsellor.service";
import type { Counsellor } from "@/types";

export default function AdminCounsellorsPage() {
  const admin = useRequiredUser();
  const qc = useQueryClient();
  const { data, isLoading } = useCounsellors(true);
  const [modal, setModal] = useState<{ open: boolean; counsellor: Counsellor | null }>({ open: false, counsellor: null });
  const [flash, setFlash] = useState<string | null>(null);
  const invalidate = () => { qc.invalidateQueries({ queryKey: queryKeys.counsellors }); qc.invalidateQueries({ queryKey: queryKeys.admin.overview }); };

  const save = useMutation({
    mutationFn: (v: CounsellorOutput) => (modal.counsellor ? counsellorService.update(modal.counsellor.id, v, admin.id) : counsellorService.create(v, admin.id)),
    onSuccess: (c) => { invalidate(); setFlash(`${c.name} was ${modal.counsellor ? "updated" : "added"}.`); setModal({ open: false, counsellor: null }); },
  });
  const toggle = useMutation({
    mutationFn: (c: Counsellor) => counsellorService.setActive(c.id, !c.active, admin.id),
    onSuccess: (c) => { invalidate(); setFlash(`${c.name} is now ${c.active ? "active" : "inactive"}.`); },
  });

  return (
    <>
      <PageHeader eyebrow="Administration" title="Counsellors" description="Manage the counsellor directory that members see." actions={<Button onClick={() => { save.reset(); setModal({ open: true, counsellor: null }); }}><Plus className="h-4 w-4" />Add counsellor</Button>} />
      {flash && <Alert tone="success" className="mb-5">{flash}</Alert>}
      {isLoading ? <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}</div> : (
        <div className="space-y-3">
          {data?.map((c) => (
            <article key={c.id} className={`card flex flex-col gap-4 p-5 md:flex-row md:items-center ${c.active ? "" : "opacity-70"}`}>
              <div className="flex flex-1 items-center gap-4">
                <Avatar name={c.name} src={c.photo || undefined} size="lg" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h2 className="font-medium text-ink">{c.name}</h2><AvailabilityBadge availability={c.availability} />{!c.active && <Badge tone="rose">Inactive</Badge>}</div>
                  <p className="text-sm text-ink-muted">{c.title} · {c.yearsExperience} yrs · {c.email}</p>
                  <p className="mt-1 truncate text-xs text-ink-muted">{c.expertise.join(" · ")}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 border-t border-line pt-3 md:border-0 md:pt-0">
                <div className="w-40"><Toggle checked={c.active} onChange={() => toggle.mutate(c)} label={c.active ? "Active" : "Inactive"} /></div>
                <Button size="sm" variant="outline" onClick={() => { save.reset(); setModal({ open: true, counsellor: c }); }}><Pencil className="h-4 w-4" />Edit</Button>
              </div>
            </article>
          ))}
        </div>
      )}
      <CounsellorFormModal open={modal.open} counsellor={modal.counsellor} onClose={() => setModal({ open: false, counsellor: null })} onSubmit={(v) => save.mutate(v)} saving={save.isPending} error={save.error?.message} />
    </>
  );
}
