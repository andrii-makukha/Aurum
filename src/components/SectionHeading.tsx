type Props = {
  kicker: string;
  title: string;
  subtitle?: string;
};

export default function SectionHeading({ kicker, title, subtitle }: Props) {
  return (
      <div className="relative">
        <p className="text-xs uppercase tracking-[0.35em] opacity-60">{kicker}</p>
        <h2 className="mt-3 font-serif text-2xl md:text-4xl tracking-widest">
          {title}
        </h2>
        {subtitle ? (
            <p className="mt-3 max-w-3xl text-sm md:text-base opacity-75 leading-relaxed">
              {subtitle}
            </p>
        ) : null}
        <div className="mt-6 h-px w-full bg-gradient-to-r from-transparent via-gold/35 to-transparent" />
      </div>
  );
}
