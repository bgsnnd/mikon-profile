"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { HeroSlide } from "@/lib/types";

export function HeroSlider({
  slides,
  intervalSec,
}: {
  slides: HeroSlide[];
  intervalSec: number;
}) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = slides.length;
  const safeActive = count > 0 ? active % count : 0;
  const current = slides[safeActive];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (count <= 1 || paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % count);
    }, intervalSec * 1000);
    return () => window.clearInterval(timer);
  }, [count, paused, reducedMotion, intervalSec]);

  function step(delta: number) {
    if (count <= 1) return;
    setActive((prev) => (prev + delta + count) % count);
  }

  return (
    <div
      className="relative min-h-[280px] overflow-hidden border-t border-white/15 md:col-span-6 md:min-h-0 md:border-l md:border-t-0 lg:col-span-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStartX.current;
        const end = event.changedTouches[0]?.clientX ?? null;
        touchStartX.current = null;
        if (start !== null && end !== null && Math.abs(start - end) > 40) {
          step(start > end ? 1 : -1);
        }
      }}
    >
      {slides.map((slide, index) => {
        const isActive = index === safeActive;
        return (
          <div
            key={`${slide.image}-${index}`}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ${
              isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.title || "Dokumentasi plant CV. Srity Mitra Konstruksi"}
              fill
              className={`object-cover object-center transition-transform duration-[4000ms] ease-out ${
                isActive ? "scale-100" : "scale-[1.04]"
              }`}
              sizes="(max-width: 768px) 100vw, 50vw"
              unoptimized
              priority={index === 0}
            />
          </div>
        );
      })}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-t from-ink/90 via-ink/45 to-transparent" />

      <div className="absolute inset-x-0 bottom-2 z-20 flex items-end justify-between gap-4 px-5 py-4">
        <div className="min-w-0 border-l-2 border-amber pl-3">
          {current?.eyebrow && (
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber">
              {current.eyebrow}
            </p>
          )}
          {current?.title && (
            <p className="mt-0.5 truncate font-heading text-base font-bold uppercase tracking-tight text-white">
              {current.title}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {current?.badge && (
            <span className="bg-navy/90 px-2.5 py-1 font-mono text-[10px] tabular-nums text-amber">
              {current.badge}
            </span>
          )}
          {count > 1 && (
            <div className="flex items-center border border-white/25 bg-ink/80">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Slide sebelumnya"
                className="grid h-7 w-7 place-items-center text-white transition hover:bg-white/10 hover:text-amber"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="px-1.5 font-mono text-[10px] tabular-nums text-slate-300">
                {String(safeActive + 1).padStart(2, "0")}/{String(count).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Slide berikutnya"
                className="grid h-7 w-7 place-items-center text-white transition hover:bg-white/10 hover:text-amber"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {count > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex h-1 gap-px bg-black/30">
          {slides.map((slide, index) => {
            const isActive = index === safeActive;
            return (
              <button
                key={`bar-${slide.image}-${index}`}
                type="button"
                aria-label={`Pilih slide ${index + 1}`}
                onClick={() => setActive(index)}
                className={`h-full flex-1 transition-colors ${
                  isActive ? "bg-amber" : "bg-white/25 hover:bg-white/50"
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
