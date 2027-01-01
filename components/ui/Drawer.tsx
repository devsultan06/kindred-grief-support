"use client";

import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useDialogBehaviour } from "@/lib/hooks/useDialogBehaviour";
import { cn } from "@/lib/utils/cn";

/** Slide-in panel for mobile navigation and the AI conversation list. */
export function Drawer({ open, onClose, label, children, className }: { open: boolean; onClose: () => void; label: string; children: ReactNode; className?: string }) {
  if (!open) return null;
  return <DrawerPanel onClose={onClose} label={label} className={className}>{children}</DrawerPanel>;
}

function DrawerPanel({ onClose, label, children, className }: { onClose: () => void; label: string; children: ReactNode; className?: string }) {
  const ref = useDialogBehaviour<HTMLDivElement>(true, onClose);
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-forest-900/30" onClick={onClose} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={cn("absolute inset-y-0 left-0 flex w-[85%] max-w-[300px] flex-col bg-canvas shadow-lift focus:outline-none", className)}>
        <button type="button" onClick={onClose} aria-label={`Close ${label.toLowerCase()}`} className="absolute right-3 top-4 z-10 rounded-full p-2 text-current opacity-70 hover:opacity-100">
          <X className="h-5 w-5" />
        </button>
        {children}
      </div>
    </div>
  );
}
