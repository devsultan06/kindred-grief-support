"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useId, type ReactNode } from "react";
import { useDialogBehaviour } from "@/lib/hooks/useDialogBehaviour";
import { cn } from "@/lib/utils/cn";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  width?: "md" | "lg";
}

export function Modal({ open, ...rest }: ModalProps) {
  return <AnimatePresence>{open && <ModalPanel {...rest} />}</AnimatePresence>;
}

function ModalPanel({ onClose, title, description, children, width = "md" }: Omit<ModalProps, "open">) {
  const ref = useDialogBehaviour<HTMLDivElement>(true, onClose);
  const titleId = useId();
  const descId = useId();
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <motion.div className="absolute inset-0 bg-forest-900/30 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={cn("relative max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-lift focus:outline-none sm:rounded-3xl sm:p-8", width === "md" ? "max-w-lg" : "max-w-2xl")}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <button type="button" onClick={onClose} aria-label="Close dialog" className="absolute right-4 top-4 rounded-full p-2 text-ink-muted hover:bg-cream hover:text-ink">
          <X className="h-4 w-4" />
        </button>
        <h2 id={titleId} className="pr-8 font-serif text-2xl text-forest-900">{title}</h2>
        {description && <p id={descId} className="mt-1.5 text-sm text-ink-muted">{description}</p>}
        <div className="mt-6">{children}</div>
      </motion.div>
    </div>
  );
}

/** Standard footer for confirm dialogs. */
export function ModalActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end sm:gap-3">{children}</div>;
}
