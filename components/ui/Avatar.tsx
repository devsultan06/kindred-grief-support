import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import { initials } from "@/lib/utils/format";

const sizes = { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-base", xl: "h-20 w-20 text-xl" } as const;
const px = { sm: 32, md: 40, lg: 56, xl: 80 } as const;

export function Avatar({ name, src, size = "md", className }: { name: string; src?: string; size?: keyof typeof sizes; className?: string }) {
  return (
    <span className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-sage-100 font-medium text-forest-700", sizes[size], className)}>
      {src ? <Image src={src} alt={name} width={px[size] * 2} height={px[size] * 2} className="h-full w-full object-cover" /> : initials(name)}
    </span>
  );
}
