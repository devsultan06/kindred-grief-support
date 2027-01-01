import { SUPPORT_RESOURCES } from "@/lib/resources";

export function ResourceList({ title }: { title: string }) {
  return (
    <section aria-labelledby="resources-heading">
      <h2 id="resources-heading" className="font-medium text-ink">{title}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {SUPPORT_RESOURCES.map((r) => (
          <article key={r.title} className="rounded-2xl border border-line bg-canvas p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-100 text-forest-700"><r.icon className="h-5 w-5" aria-hidden /></span>
            <h3 className="mt-4 font-serif text-lg text-forest-900">{r.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{r.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
