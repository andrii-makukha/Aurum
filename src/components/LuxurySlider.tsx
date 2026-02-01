"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";

type Item = {
  src: string;
  alt: string;
  caption: string;
};

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export default function LuxurySlider({ items }: { items: Item[] }) {
  const t = useTranslations("galleryPage");

  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const startX = useRef<number | null>(null);
  const dragging = useRef(false);

  const safeItems = useMemo(() => items.filter(Boolean), [items]);
  const total = safeItems.length;
  const current = safeItems[index];

  function prev() {
    setIndex((i) => (i - 1 + total) % total);
  }

  function next() {
    setIndex((i) => (i + 1) % total);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  useEffect(() => {
    setLoaded(false);
    setAnimKey((k) => k + 1);
  }, [index]);

  if (total === 0) {
    return (
        <div className="rounded-3xl border border-gold/20 bg-black/40 p-10 text-sm opacity-75">
          {t("slider.empty")}
        </div>
    );
  }

  return (
      <div className="relative rounded-3xl border border-gold/25 bg-black/40 overflow-hidden">
        {/* ambient glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-gradient-to-br from-gold/12 to-transparent blur-2xl" />
          <div className="absolute -bottom-28 -right-28 w-96 h-96 rounded-full bg-gradient-to-tr from-gold/12 to-transparent blur-2xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/40" />
        </div>

        {/* MAIN */}
        <div
            className="relative"
            onPointerDown={(e) => {
              dragging.current = true;
              startX.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (!dragging.current || startX.current === null) return;
              const dx = e.clientX - startX.current;
              dragging.current = false;
              startX.current = null;

              if (dx > 40) prev();
              else if (dx < -40) next();
            }}
            onPointerCancel={() => {
              dragging.current = false;
              startX.current = null;
            }}
        >
          {/* image frame */}
          <div className="relative aspect-[16/9] w-full select-none">
            <Image
                src={current.src}
                alt={current.alt}
                fill
                sizes="(max-width: 768px) 100vw, 1100px"
                className={`object-cover transition duration-700 ${
                    loaded ? "opacity-100 scale-100" : "opacity-0 scale-[1.02]"
                }`}
                onLoad={() => setLoaded(true)}
                priority
            />

            {/* cinematic overlay */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/30" />

            {/* top hairline */}
            <div className="pointer-events-none absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/35 to-transparent" />

            {/* caption glass panel */}
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-7">
              <div className="relative">
                <div className="rounded-2xl border border-gold/20 bg-black/35 backdrop-blur px-5 py-4 md:px-6 md:py-5 shadow-[0_18px_60px_rgba(0,0,0,0.65)]">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs uppercase tracking-[0.35em] opacity-70">
                      <span className="text-gold/90">{pad2(index + 1)}</span>
                      <span className="opacity-40"> / {pad2(total)}</span>
                    </p>

                    <div className="hidden md:block h-px flex-1 bg-gradient-to-r from-transparent via-gold/25 to-transparent" />
                  </div>

                  <p
                      key={animKey}
                      className="
                    mt-2 font-serif text-lg md:text-2xl tracking-wide
                    animate-[aurumCaption_520ms_ease-out]
                  "
                  >
                    {current.caption}
                  </p>
                </div>

                <div className="pointer-events-none absolute inset-0 rounded-2xl shadow-[0_0_0_1px_rgba(212,175,55,0.08),0_0_30px_rgba(212,175,55,0.06)]" />
              </div>
            </div>

            {/* prev/next */}
            <button
                type="button"
                aria-label={t("slider.prevAria")}
                onClick={prev}
                className="
              group absolute left-4 md:left-6 top-1/2 -translate-y-1/2
              rounded-2xl border border-gold/25 bg-black/45 backdrop-blur
              px-3 py-3
              hover:border-gold/70
              transition
              shadow-[0_16px_45px_rgba(0,0,0,0.6)]
            "
            >
            <span className="text-gold/90 text-xl leading-none group-hover:text-gold">
              ‹
            </span>
            </button>

            <button
                type="button"
                aria-label={t("slider.nextAria")}
                onClick={next}
                className="
              group absolute right-4 md:right-6 top-1/2 -translate-y-1/2
              rounded-2xl border border-gold/25 bg-black/45 backdrop-blur
              px-3 py-3
              hover:border-gold/70
              transition
              shadow-[0_16px_45px_rgba(0,0,0,0.6)]
            "
            >
            <span className="text-gold/90 text-xl leading-none group-hover:text-gold">
              ›
            </span>
            </button>
          </div>
        </div>

        {/* DOTS */}
        <div className="relative flex items-center justify-center gap-2.5 p-5">
          {safeItems.map((_, i) => (
              <button
                  key={i}
                  aria-label={t("slider.dotAria", { index: i + 1 })}
                  onClick={() => setIndex(i)}
                  className={`
              h-2.5 rounded-full transition
              ${i === index ? "w-10 bg-gold/90" : "w-2.5 bg-gold/25 hover:bg-gold/45"}
            `}
              />
          ))}
        </div>

        <style jsx global>{`
            @keyframes aurumCaption {
                from {
                    opacity: 0;
                    transform: translateY(6px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        `}</style>
      </div>
  );
}