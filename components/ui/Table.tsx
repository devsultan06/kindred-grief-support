import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

/** Shared data-table primitives so every table in the app looks the same. */
export function Table({ children, minWidth = "min-w-[760px]" }: { children: ReactNode; minWidth?: string }) {
  return (
    <div className="scrollbar-thin relative overflow-x-auto">
      <table className={cn("w-full text-left text-sm", minWidth)}>{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="border-b border-line bg-canvas">
      <tr>{children}</tr>
    </thead>
  );
}

export function Th({ className, children, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return <th scope="col" className={cn("whitespace-nowrap px-5 py-3 font-inter text-[11px] font-semibold uppercase tracking-wider text-ink-muted", className)} {...props}>{children}</th>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-line">{children}</tbody>;
}

export function Tr({ children, className }: { children: ReactNode; className?: string }) {
  return <tr className={cn("transition-colors hover:bg-canvas", className)}>{children}</tr>;
}

export function Td({ className, children, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn("whitespace-nowrap px-5 py-3.5 text-[13.5px] text-ink-soft", className)} {...props}>{children}</td>;
}

export function TableCard({ title, description, toolbar, children, className }: { title?: string; description?: string; toolbar?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("card overflow-hidden", className)}>
      {(title || toolbar) && (
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 md:flex-row md:items-center md:justify-between">
          {title && (
            <div>
              <h2 className="font-medium text-ink">{title}</h2>
              {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
            </div>
          )}
          {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
