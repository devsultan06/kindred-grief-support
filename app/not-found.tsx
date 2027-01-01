import { ButtonLink } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <LogoMark className="h-10 w-10" />
      <p className="eyebrow mt-8">Page not found</p>
      <h1 className="display mt-3 text-4xl">This path doesn&apos;t lead anywhere.</h1>
      <p className="mt-3 max-w-md text-ink-muted">The page may have moved, or the link may be incomplete.</p>
      <ButtonLink href="/" className="mt-8">Return home</ButtonLink>
    </main>
  );
}
