"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "@/lib/pagination";
import { cn } from "@/lib/utils/cn";

function getPageItems(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const sorted = Array.from(new Set([1, total, current - 1, current, current + 1])).filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const items: Array<number | "ellipsis"> = [];
  sorted.forEach((page, i) => {
    const prev = sorted[i - 1];
    if (i > 0 && prev !== undefined && page - prev > 1) items.push("ellipsis");
    items.push(page);
  });
  return items;
}

const navBtn = "inline-flex h-8 w-8 items-center justify-center rounded-[9px] border border-line text-ink-soft transition-colors hover:bg-sage-50 hover:text-forest-700 disabled:cursor-not-allowed disabled:opacity-40";

export function TablePagination({ pagination, onPageChange, disabled = false, className }: { pagination: PaginationMeta; onPageChange: (page: number) => void; disabled?: boolean; className?: string }) {
  if (pagination.total === 0) return null;
  const pages = getPageItems(pagination.page, pagination.totalPages);
  return (
    <div className={cn("flex flex-col gap-3 border-t border-line px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between", className)}>
      <p className="text-[12.5px] text-ink-muted">
        Showing <span className="font-medium text-ink">{pagination.from}–{pagination.to}</span> of <span className="font-medium text-ink">{pagination.total}</span>
      </p>
      {pagination.totalPages > 1 && (
        <nav className="flex items-center gap-1 self-end sm:self-auto" aria-label="Pagination">
          <button type="button" onClick={() => onPageChange(pagination.page - 1)} disabled={disabled || !pagination.hasPreviousPage} className={navBtn} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
          {pages.map((item, i) =>
            item === "ellipsis" ? (
              <span key={`e-${i}`} className="inline-flex h-8 w-6 items-center justify-center text-[12px] text-ink-muted">…</span>
            ) : (
              <button key={item} type="button" onClick={() => onPageChange(item)} disabled={disabled} aria-label={`Page ${item}`} aria-current={item === pagination.page ? "page" : undefined}
                className={cn("inline-flex h-8 min-w-8 items-center justify-center rounded-[9px] px-2 text-[12.5px] font-medium transition-colors disabled:cursor-not-allowed", item === pagination.page ? "bg-forest-700 text-white" : "border border-line text-ink-soft hover:bg-sage-50 hover:text-forest-700")}>
                {item}
              </button>
            )
          )}
          <button type="button" onClick={() => onPageChange(pagination.page + 1)} disabled={disabled || !pagination.hasNextPage} className={navBtn} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
        </nav>
      )}
    </div>
  );
}
