import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const columns = [
  { title: "Product", links: [{ href: "/how-it-works", label: "How it works" }, { href: "/#counselling", label: "Human counselling" }, { href: "/#safety", label: "Privacy & safety" }] },
  { title: "Company", links: [{ href: "/about", label: "About Kindred" }, { href: "/#faq", label: "FAQ" }, { href: "/register", label: "Create account" }] },
  { title: "Portals", links: [{ href: "/login", label: "Member sign in" }, { href: "/counsellor/login", label: "Counsellor portal" }, { href: "/admin/login", label: "Admin portal" }] },
];

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-cream/60">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">A quieter place to talk. Everyday companionship and human grief counselling, designed with care.</p>
        </div>
        {columns.map((c) => (
          <div key={c.title}>
            <p className="eyebrow">{c.title}</p>
            <ul className="mt-4 space-y-2.5">
              {c.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="text-sm text-ink-soft hover:text-forest-800">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-ink-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Kindred. Frontend prototype. Not a medical or emergency service.</p>
          <p>Photography via Unsplash.</p>
        </div>
      </div>
    </footer>
  );
}
