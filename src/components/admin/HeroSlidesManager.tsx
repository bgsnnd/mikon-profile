"use client";

import { useActionState, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";

import { saveHeroSlidesAction, type ActionState } from "@/app/actions";
import { FormStatus } from "@/components/admin/FormStatus";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { HeroSlide } from "@/lib/types";

const initial: ActionState = null;

export function HeroSlidesManager({
  initialSlides,
  initialInterval,
}: {
  initialSlides: HeroSlide[];
  initialInterval: number;
}) {
  const [slides, setSlides] = useState<HeroSlide[]>(initialSlides);
  const [interval, setInterval] = useState(initialInterval);
  const [state, action, pending] = useActionState(saveHeroSlidesAction, initial);

  function addSlide() {
    setSlides((prev) => [
      ...prev,
      { image: "", eyebrow: "Dokumentasi Lapangan", title: "", badge: String(new Date().getFullYear()) },
    ]);
  }

  function updateSlide(index: number, patch: Partial<HeroSlide>) {
    setSlides((prev) => prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  }

  function moveSlide(index: number, direction: -1 | 1) {
    setSlides((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeSlide(index: number) {
    setSlides((prev) => (prev.length <= 1 ? prev : prev.filter((_, idx) => idx !== index)));
  }

  return (
    <form action={action} className="mt-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-navy">Slideshow Hero</h2>
          <p className="mt-1 text-xs text-slate-500">
            Atur daftar foto yang berganti otomatis di bagian Hero halaman utama.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addSlide}
            disabled={slides.length >= 20}
            className="btn btn-secondary"
          >
            <Plus size={15} /> Tambah Slide
          </button>
          <button type="submit" disabled={pending} className="btn btn-primary">
            <Save size={15} /> {pending ? "Menyimpan..." : "Simpan Slideshow"}
          </button>
        </div>
      </div>

      <FormStatus state={state} />
      <input type="hidden" name="slides_json" value={JSON.stringify(slides)} />

      <div className="mt-6 max-w-xs">
        <label className="field-label" htmlFor="hero_slide_interval">
          Interval Pergantian (detik)
        </label>
        <input
          id="hero_slide_interval"
          name="hero_slide_interval"
          type="number"
          min={2}
          max={30}
          value={interval}
          onChange={(event) => setInterval(Number(event.target.value) || 5)}
          className="field"
        />
        <p className="mt-1 text-[11px] text-slate-400">Rentang 2–30 detik. Berhenti sementara saat kursor diarahkan ke foto.</p>
      </div>

      <div className="mt-6 space-y-5">
        {slides.map((slide, index) => (
          <div key={index} className="border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-navy">
                Slide #{String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => moveSlide(index, -1)}
                  disabled={index === 0}
                  aria-label="Naikkan urutan"
                  className="btn btn-secondary btn-sm"
                >
                  <ArrowUp size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => moveSlide(index, 1)}
                  disabled={index === slides.length - 1}
                  aria-label="Turunkan urutan"
                  className="btn btn-secondary btn-sm"
                >
                  <ArrowDown size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => removeSlide(index)}
                  disabled={slides.length <= 1}
                  aria-label="Hapus slide"
                  className="btn btn-danger btn-sm"
                >
                  <Trash2 size={13} /> Hapus
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <ImageUpload
                  name={`slide_image_${index}`}
                  label="Foto Slide"
                  value={slide.image}
                  onChange={(url) => updateSlide(index, { image: url })}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                <div>
                  <label className="field-label" htmlFor={`eyebrow_${index}`}>Label Kecil</label>
                  <input
                    id={`eyebrow_${index}`}
                    maxLength={80}
                    value={slide.eyebrow}
                    onChange={(event) => updateSlide(index, { eyebrow: event.target.value })}
                    placeholder="Dokumentasi Lapangan"
                    className="field"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor={`badge_${index}`}>Badge / Tahun</label>
                  <input
                    id={`badge_${index}`}
                    maxLength={24}
                    value={slide.badge}
                    onChange={(event) => updateSlide(index, { badge: event.target.value })}
                    placeholder="2026"
                    className="field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor={`title_${index}`}>Judul Slide</label>
                  <input
                    id={`title_${index}`}
                    maxLength={160}
                    value={slide.title}
                    onChange={(event) => updateSlide(index, { title: event.target.value })}
                    placeholder="Batching Plant & Silo 60 Ton — Ponorogo"
                    className="field"
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </form>
  );
}
