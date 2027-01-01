import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, pageCount, total, onChange }: { page: number; pageCount: number; total: number; onChange: (page: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-3.5 text-sm text-ink-muted">
      <span>{total} {total === 1 ? "result" : "results"}</span>
      <div className="flex items-center gap-2">
        <button onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page" className="rounded-lg border border-line p-1.5 hover:bg-cream disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
        <span className="tabular-nums">Page {page} of {pageCount}</span>
        <button onClick={() => onChange(page + 1)} disabled={page >= pageCount} aria-label="Next page" className="rounded-lg border border-line p-1.5 hover:bg-cream disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
