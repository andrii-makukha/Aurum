type Props = {
  icon: string;
  title: string;
  subtitle: string;
  bullets: string[];
};

export default function ServiceCard({ icon, title, subtitle, bullets }: Props) {
  const safeBullets = (bullets || []).filter((b) => Boolean(b && b.trim()));

  return (
      <article
          className="
        group relative overflow-hidden rounded-3xl border border-gold/20 bg-black/40
        p-7 md:p-8 transition
        hover:border-gold/45
        focus-within:border-gold/55
      "
      >
        {/* subtle shine */}
        <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition">
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-gradient-to-br from-gold/15 to-transparent blur-2xl" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-tr from-gold/10 to-transparent blur-2xl" />
        </div>

        <div className="relative">
          <div className="flex items-start gap-4">
            <div
                aria-hidden="true"
                className="shrink-0 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/25 bg-black/40 text-xl"
            >
              {icon}
            </div>

            <div>
              <h3 className="font-serif text-xl md:text-2xl tracking-wide">{title}</h3>
              <p className="mt-2 text-sm opacity-75 leading-relaxed">{subtitle}</p>
            </div>
          </div>

          {safeBullets.length > 0 ? (
              <ul className="mt-6 space-y-2 text-sm opacity-80">
                {safeBullets.map((b, i) => (
                    <li key={`${i}-${b}`} className="flex gap-3">
                      <span className="mt-2 inline-block h-1.5 w-1.5 rounded-full bg-gold/80" />
                      <span className="leading-relaxed">{b}</span>
                    </li>
                ))}
              </ul>
          ) : null}
        </div>
      </article>
  );
}