import { Check } from "lucide-react";
import { passwordRules } from "@/lib/validations/auth";
import { cn } from "@/lib/utils/cn";

export function PasswordChecklist({ value }: { value: string }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 pt-1">
      {passwordRules.map((r) => {
        const ok = r.test(value);
        return (
          <li key={r.id} className={cn("flex items-center gap-1.5 text-xs", ok ? "text-forest-700" : "text-ink-muted")}>
            <span className={cn("flex h-3.5 w-3.5 items-center justify-center rounded-full", ok ? "bg-sage-200" : "bg-sand")}>{ok && <Check className="h-2.5 w-2.5" />}</span>
            {r.label}
          </li>
        );
      })}
    </ul>
  );
}
