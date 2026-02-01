import { ReactNode } from "react";

export default function LegalPageShell({
                                         title,
                                         subtitle,
                                         kicker = "Rechtliches",
                                         children,
                                         className,
                                         innerClassName,
                                       }: {
  title: string;
  subtitle?: string;
  kicker?: string;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
      <div className={["px-6", className].filter(Boolean).join(" ")}>
        <header className="max-w-4xl mx-auto pt-16 md:pt-24 pb-10 md:pb-14">
          <div className="rounded-3xl border border-gold/25 bg-black/40 p-8 md:p-12">
            <p className="text-xs uppercase tracking-[0.35em] opacity-60">{kicker}</p>

            <h1 className="mt-3 font-serif text-3xl md:text-4xl tracking-wide">
              {title}
            </h1>

            {subtitle ? (
                <p className="mt-4 text-sm md:text-base opacity-70 leading-relaxed">
                  {subtitle}
                </p>
            ) : null}
          </div>
        </header>

        <main
            aria-label={title}
            className="max-w-4xl mx-auto pb-16 md:pb-24"
        >
          <div
              className={[
                "rounded-3xl border border-gold/20 bg-black/40 p-8 md:p-12",
                innerClassName,
              ]
                  .filter(Boolean)
                  .join(" ")}
          >
            {children}
          </div>
        </main>
      </div>
  );
}