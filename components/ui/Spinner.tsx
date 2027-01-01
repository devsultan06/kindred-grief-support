import { cn } from "@/lib/utils/cn";

export function Spinner({ className }: { className?: string }) {
  return <span role="status" aria-label="Loading" className={cn("inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)} />;
}

export function FullPageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center text-sage-500">
      <Spinner className="h-6 w-6" />
    </div>
  );
}
