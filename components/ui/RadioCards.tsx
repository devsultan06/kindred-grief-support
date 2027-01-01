"use client";

import type { LucideIcon } from "lucide-react";
import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface RadioCardOption<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: LucideIcon;
}

type RadioCardsProps<T extends string> = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value"> & {
  legend: string;
  options: RadioCardOption<T>[];
  error?: string;
  layout?: "stack" | "row";
  /** Controlled usage (outside react-hook-form). */
  selected?: T;
  onSelect?: (value: T) => void;
};

/**
 * Native radio inputs styled as cards: keyboard arrows, form semantics and
 * screen-reader announcements all come from the browser for free.
 */
function RadioCardsInner<T extends string>({ legend, options, error, layout = "stack", selected, onSelect, name, className, ...inputProps }: RadioCardsProps<T>, ref: React.Ref<HTMLInputElement>) {
  return (
    <fieldset className={className}>
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      <div className={cn("mt-2 grid gap-2", layout === "row" ? "grid-cols-3" : "gap-3")}>
        {options.map(({ value, label, description, icon: Icon }) => (
          <label key={value} className="group relative cursor-pointer">
            <input
              ref={ref}
              type="radio"
              name={name}
              value={value}
              className="peer sr-only"
              {...(selected !== undefined ? { checked: selected === value, onChange: () => onSelect?.(value) } : {})}
              {...inputProps}
            />
            <span
              className={cn(
                "flex rounded-2xl border border-line bg-white transition peer-checked:border-forest-600 peer-checked:bg-sage-50 peer-checked:ring-4 peer-checked:ring-sage-100 peer-focus-visible:ring-4 peer-focus-visible:ring-forest-500/40 group-hover:border-sage-300",
                layout === "row" ? "flex-col items-center gap-1.5 px-2 py-3 text-sm text-ink-soft peer-checked:text-forest-800" : "items-start gap-3.5 p-4"
              )}
            >
              {Icon && (
                <span className={cn("flex shrink-0 items-center justify-center", layout === "row" ? "" : "h-9 w-9 rounded-xl bg-sage-100 text-forest-700")}>
                  <Icon className="h-4 w-4" />
                </span>
              )}
              {layout === "row" ? (
                label
              ) : (
                <span>
                  <span className="block font-medium text-ink">{label}</span>
                  {description && <span className="mt-0.5 block text-sm text-ink-muted">{description}</span>}
                </span>
              )}
            </span>
          </label>
        ))}
      </div>
      {error && <p role="alert" className="mt-1.5 text-[13px] text-rose-600">{error}</p>}
    </fieldset>
  );
}

export const RadioCards = forwardRef(RadioCardsInner) as <T extends string>(props: RadioCardsProps<T> & { ref?: React.Ref<HTMLInputElement> }) => ReturnType<typeof RadioCardsInner>;
