type Props = {
  kicker?: string;
  title: string;
  subtitle?: string;

  /** Heading level for SEO/structure. Default: h2 */
  as?: "h1" | "h2" | "h3";

  /** Optional anchor id (e.g. for links / ToC) */
  id?: string;
};

export default function SectionHeading({
                                         kicker,
                                         title,
                                         subtitle,
                                         as = "h2",
                                         id,
                                       }: Props) {
  const HeadingTag = as;

  return (
      <div className="relative" id={id}>
        {kicker ? (
            <p className="text-xs uppercase tracking-[0.35em] opacity-60">{kicker}</p>
        ) : null}

        <HeadingTag className="mt-3 font-serif text-2xl md:text-4xl tracking-widest">
          {title}
        </HeadingTag>

        {subtitle ? (
            <p className="mt-3 max-w-3xl text-sm md:text-base opacity-75 leading-relaxed">
              {subtitle}
            </p>
        ) : null}

        <div className="mt-6 h-px w-full bg-gradient-to-r from-transparent via-gold/35 to-transparent" />
      </div>
  );
}