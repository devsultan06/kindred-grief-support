import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";
import { formatTime } from "@/lib/utils/format";

export function MessageBubble({ mine, body, time, author }: { mine: boolean; body: string; time: string; author?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[85%] sm:max-w-[70%]", mine && "text-right")}>
        {author && <p className="mb-1 px-1 text-xs text-ink-muted">{author}</p>}
        <div className={cn("inline-block whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-left text-[15px] leading-relaxed", mine ? "rounded-br-md bg-forest-700 text-white" : "rounded-bl-md border border-line bg-white text-ink")}>{body}</div>
        <p className="mt-1 px-1 font-inter text-[11px] text-ink-muted">{formatTime(time)}</p>
      </div>
    </motion.div>
  );
}

export function SystemMessage({ body }: { body: string }) {
  return (
    <div className="flex justify-center">
      <p className="rounded-full bg-cream px-3.5 py-1.5 text-center text-xs text-ink-muted">{body}</p>
    </div>
  );
}

export function TypingIndicator({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2" aria-live="polite">
      <div className="flex gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-4 py-3">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-sage-400" animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />
        ))}
      </div>
      <span className="text-xs text-ink-muted">{label}</span>
    </div>
  );
}
