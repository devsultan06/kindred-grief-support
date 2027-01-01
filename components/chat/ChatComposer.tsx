"use client";

import { useState, type KeyboardEvent } from "react";
import { SendHorizontal } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function ChatComposer({ onSend, disabled, placeholder = "Write a message…", hint }: { onSend: (text: string) => void; disabled?: boolean; placeholder?: string; hint?: string }) {
  const [value, setValue] = useState("");

  function submit() {
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <div className="border-t border-line bg-white p-3 sm:p-4">
      <div className="flex items-end gap-2 rounded-2xl border border-line bg-canvas p-1.5 focus-within:border-forest-500 focus-within:ring-4 focus-within:ring-sage-100">
        <label htmlFor="chat-input" className="sr-only">Message</label>
        <textarea id="chat-input" rows={1} value={value} disabled={disabled} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} placeholder={placeholder} className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-[15px] text-ink placeholder:text-ink-muted/70 focus:outline-none disabled:cursor-not-allowed" />
        <button onClick={submit} disabled={disabled || !value.trim()} aria-label="Send message" className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition", value.trim() && !disabled ? "bg-forest-700 text-white hover:bg-forest-800" : "bg-sand text-ink-muted")}>
          <SendHorizontal className="h-[18px] w-[18px]" />
        </button>
      </div>
      {hint && <p className="mt-2 px-1 text-[11px] text-ink-muted">{hint}</p>}
    </div>
  );
}
