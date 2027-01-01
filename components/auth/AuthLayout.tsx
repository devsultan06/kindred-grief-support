import Image from "next/image";
import { Logo } from "@/components/ui/Logo";

export function AuthLayout({ children, quote = "You don't have to carry everything alone.", image = "/images/hero-conversation.jpg", suffix }: { children: React.ReactNode; quote?: string; image?: string; suffix?: string }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden overflow-hidden bg-forest-800 lg:block">
        <Image src={image} alt="" fill sizes="50vw" className="object-cover opacity-55 mix-blend-luminosity" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/30 to-forest-900/40" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo tone="light" suffix={suffix} />
          <blockquote className="max-w-md">
            <p className="font-serif text-4xl leading-tight text-white">&ldquo;{quote}&rdquo;</p>
            <p className="mt-5 text-sm text-sage-200">Kindred · companionship and grief support</p>
          </blockquote>
        </div>
      </aside>
      <main className="flex flex-col px-5 py-8 sm:px-10">
        <div className="lg:hidden"><Logo suffix={suffix} /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">{children}</div>
        <p className="text-center text-xs text-ink-muted">Prototype: authentication is simulated and not secure.</p>
      </main>
    </div>
  );
}
