export function SectionHeading({ tag, title, intro }: { tag: string; title: string; intro?: string }) {
  return (
    <div className="mb-10 max-w-2xl">
      <p className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-brand-ink">
        <span aria-hidden className="h-0.5 w-10 bg-brand" />
        {tag}
      </p>
      <h2 className="display text-5xl sm:text-6xl">{title}</h2>
      {intro && <p className="mt-4 text-base leading-relaxed text-muted">{intro}</p>}
    </div>
  )
}
