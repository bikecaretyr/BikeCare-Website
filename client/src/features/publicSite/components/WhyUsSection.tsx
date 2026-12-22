const REASONS = [
  ['🔬', 'Diagnostic Checkup', 'Free 21-point inspection with every service'],
  ['⚙️', 'Genuine Parts', 'OEM parts from brand distributors'],
  ['💰', 'Transparent Pricing', 'No hidden costs. Detailed invoice every time'],
  ['🕐', 'Express Service', 'Most services done within 2–4 hours'],
]

export function WhyUsSection() {
  return (
    <section className="py-20 px-6 bg-surface">
      <div className="max-w-6xl mx-auto">
        <div className="section-tag">Why Choose Us</div>
        <h2 className="section-title">The Balaji Difference</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {REASONS.map(([icon, title, detail]) => (
            <div
              key={title}
              className="bg-[#090b10] border border-border rounded-xl p-5 text-center hover:border-amber/30 hover:-translate-y-1 transition-all duration-200"
            >
              <div className="text-4xl mb-3">{icon}</div>
              <div className="font-heading text-base font-semibold mb-2">{title}</div>
              <div className="text-xs text-gray-400 leading-relaxed">{detail}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
