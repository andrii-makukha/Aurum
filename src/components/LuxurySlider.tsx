"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

type Item = {
  src: string;
  alt: string;
  caption: string;
};

export default function LuxurySlider({ items }: { items: Item[] }) {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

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
  }, [index]);

  if (total === 0) {
    return (
        <div className="rounded-3xl border border-gold/20 bg-black/40 p-10 text-sm opacity-75">
          Keine Bilder verfügbar.
        </div>
    );
  }

  return (
      <div className="relative rounded-3xl border border-gold/25 bg-black/40 overflow-hidden">
        {/* subtle ambient glow */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-gradient-to-br from-gold/10 to-transparent blur-2xl" />
          <div className="absolute -bottom-28 -right-28 w-96 h-96 rounded-full bg-gradient-to-tr from-gold/10 to-transparent blur-2xl" />
        </div>

        {/* MAIN */}
        <div
            className="relative"
            onPointerDown={(e) => {
              dragging.current = true;
              startX.current = e.clientX;
            }}
            onPointerMove={(e) => {
              if (!dragging.current || startX.current === null) return;
              // no-op (we only decide on release)
            }}
            onPointerUp={(e) => {
              if (!dragging.current || startX.current === null) return;
              const dx = e.clientX - startX.current;
              dragging.current = false;
              startX.current = null;

              // swipe threshold
              if (dx > 40) prev();
              else if (dx < -40) next();
            }}
            onPointerCancel={() => {
              dragging.current = false;
              startX.current = null;
            }}
        >
          {/* image frame */}
          <div className="relative aspect-[16/9] w-full">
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
            {/* dark gradient overlay */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" />

            {/* caption */}
            <div className="absolute bottom-0 left-0 right-0 p-5 md:p-7">
              <p className="text-xs uppercase tracking-[0.35em] opacity-70">
                {index + 1} / {total}
              </p>
              <p className="mt-2 font-serif text-lg md:text-2xl tracking-wide">
                {current.caption}
              </p>
            </div>

            {/* prev/next */}
            <button
                type="button"
                aria-label="Vorheriges Bild"
                onClick={prev}
                className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 rounded-2xl border border-gold/30 bg-black/50 px-3 py-3 hover:border-gold/70 transition"
            >
              <span className="text-gold">‹</span>
            </button>
            <button
                type="button"
                aria-label="Nächstes Bild"
                onClick={next}
                className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 rounded-2xl border border-gold/30 bg-black/50 px-3 py-3 hover:border-gold/70 transition"
            >
              <span className="text-gold">›</span>
            </button>
          </div>
        </div>

        {/* THUMB DOTS */}
        <div className="relative flex items-center justify-center gap-2 p-5">
          {safeItems.map((_, i) => (
              <button
                  key={i}
                  aria-label={`Bild ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2.5 rounded-full transition ${
                      i === index ? "w-10 bg-gold/90" : "w-2.5 bg-gold/25 hover:bg-gold/45"
                  }`}
              />
          ))}
        </div>
      </div>
  );
}
