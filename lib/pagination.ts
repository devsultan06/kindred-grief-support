/** Pagination helpers, mirroring the CropHouse platform conventions. */
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  from: number;
  to: number;
}

export interface PaginatedListResult<T> {
  items: T[];
  pagination: PaginationMeta;
}

function toPositiveInt(value: unknown, fallback: number): number {
  const parsed = typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(1, Math.floor(parsed));
}

export function normalizePage(value: unknown, fallback = 1): number {
  return toPositiveInt(value, fallback);
}

export function normalizePageSize(value: unknown, fallback = DEFAULT_PAGE_SIZE): number {
  return Math.min(MAX_PAGE_SIZE, toPositiveInt(value, fallback));
}

export function buildPaginationMeta(total: number, requestedPage: number, pageSize: number): PaginationMeta {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(total) ? total : 0));
  const safePageSize = normalizePageSize(pageSize);
  const totalPages = safeTotal === 0 ? 0 : Math.ceil(safeTotal / safePageSize);
  const page = safeTotal === 0 ? 1 : Math.min(normalizePage(requestedPage), totalPages);
  return {
    page,
    pageSize: safePageSize,
    total: safeTotal,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
    from: safeTotal > 0 ? (page - 1) * safePageSize + 1 : 0,
    to: safeTotal > 0 ? Math.min(page * safePageSize, safeTotal) : 0,
  };
}

export function paginate<T>(items: T[], requestedPage: number, pageSize = DEFAULT_PAGE_SIZE): PaginatedListResult<T> {
  const pagination = buildPaginationMeta(items.length, requestedPage, pageSize);
  const start = (pagination.page - 1) * pagination.pageSize;
  return { items: items.slice(start, start + pagination.pageSize), pagination };
}
