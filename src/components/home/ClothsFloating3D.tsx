"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export default function ClothsFloating3D({
                                           src = "/images/cloths.png",
                                           alt = "AURUM — 4-Farben-System Tücher",
                                         }: {
  src?: string;
  alt?: string;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const targetRef = useRef({ rx: 0, ry: 0, x: 50, y: 40 });
  const currentRef = useRef({ rx: 0, ry: 0, x: 50, y: 40 });

  const rafRef = useRef<number | null>(null);
  const [hovered, setHovered] = useState(false);

  const [render, setRender] = useState({
    transform: "rotateX(0deg) rotateY(0deg)",
    highlight:
        "radial-gradient(circle at 50% 40%, rgba(255,255,255,0.18), transparent 60%)",
    highlightOpacity: 0.65,
  });

  const max = 9;
  const easing = 0.12;

  function tick() {
    const cur = currentRef.current;
    const trg = targetRef.current;

    cur.rx += (trg.rx - cur.rx) * easing;
    cur.ry += (trg.ry - cur.ry) * easing;
    cur.x += (trg.x - cur.x) * easing;
    cur.y += (trg.y - cur.y) * easing;

    const done =
        Math.abs(trg.rx - cur.rx) < 0.02 &&
        Math.abs(trg.ry - cur.ry) < 0.02 &&
        Math.abs(trg.x - cur.x) < 0.05 &&
        Math.abs(trg.y - cur.y) < 0.05;

    setRender({
      transform: `rotateX(${cur.rx.toFixed(3)}deg) rotateY(${cur.ry.toFixed(3)}deg) translateZ(0)`,
      highlight: `radial-gradient(circle at ${cur.x.toFixed(2)}% ${cur.y.toFixed(
          2
      )}%, rgba(255,255,255,0.18), transparent 60%)`,
      highlightOpacity: hovered ? 0.9 : 0.65,
    });

    if (!done) rafRef.current = requestAnimationFrame(tick);
    else rafRef.current = null;
  }

  function ensureRAF() {
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(tick);
  }

  const onMove = (e: React.MouseEvent) => {
    const el = wrapRef.current;
    if (!el) return;

    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;

    const ry = (px - 0.5) * (max * 2);
    const rx = (0.5 - py) * (max * 2);

    targetRef.current = { rx, ry, x: px * 100, y: py * 100 };
    ensureRAF();
  };

  const onEnter = () => {
    setHovered(true);
    ensureRAF();
  };

  const onLeave = () => {
    setHovered(false);
    targetRef.current = { rx: 0, ry: 0, x: 50, y: 40 };
    ensureRAF();
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
      <div
          ref={wrapRef}
          onMouseMove={onMove}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
          className={cx(
              "relative mx-auto w-full max-w-[420px]",
              "transform-gpu [perspective:1200px]",
              "select-none"
          )}
      >
        {/* мягкое свечение под объектом */}
        <div
            aria-hidden="true"
            className="
          pointer-events-none absolute -inset-10
          rounded-[48px] blur-3xl
          bg-gradient-to-br from-gold/18 via-gold/8 to-transparent
          opacity-80
        "
        />

        <div
            className="relative aspect-square w-full transform-gpu"
            style={{ transform: render.transform }}
        >
          {/* Сам PNG без фона */}
          <div className="absolute inset-0">
            <Image
                src={src}
                alt={alt}
                fill
                sizes="(max-width: 1024px) 85vw, 420px"
                className={cx(
                    "object-contain",
                    "[filter:drop-shadow(0_18px_22px_rgba(0,0,0,0.55))_drop-shadow(0_2px_10px_rgba(0,0,0,0.40))]",
                    hovered
                        ? "[filter:saturate(1.08)_contrast(1.06)_drop-shadow(0_22px_28px_rgba(0,0,0,0.6))_drop-shadow(0_2px_12px_rgba(0,0,0,0.45))]"
                        : ""
                )}
                priority={false}
            />
          </div>

          {/* Хайлайт внутри маски PNG (чтобы не было “движения квадрата”) */}
          <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: render.highlight,
                opacity: render.highlightOpacity,
                WebkitMaskImage: `url(${src})`,
                maskImage: `url(${src})`,
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
                WebkitMaskSize: "contain",
                maskSize: "contain",
              }}
          />

          {/* Лёгкий “верхний глянец” тоже внутри маски */}
          <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                background: "linear-gradient(to bottom, rgba(255,255,255,0.10), transparent 55%)",
                WebkitMaskImage: `url(${src})`,
                maskImage: `url(${src})`,
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: "center",
                maskPosition: "center",
                WebkitMaskSize: "contain",
                maskSize: "contain",
              }}
          />
        </div>

        {/* тень “на стол” */}
        <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -bottom-7 h-10 w-3/4 -translate-x-1/2 rounded-full blur-2xl bg-black/60 opacity-70"
        />
      </div>
  );
}