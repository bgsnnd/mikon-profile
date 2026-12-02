"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";

import type { Category, GalleryItem } from "@/lib/types";

const INITIAL_LIMIT = 8;

export function Gallery({
  items,
  categories = [],
}: {
  items: GalleryItem[];
  categories?: Category[];
}) {
  const [active, setActive] = useState<GalleryItem | null>(null);
  const [tab, setTab] = useState("Semua");
  const [expanded, setExpanded] = useState(false);

  const known = new Set(categories.map((item) => item.name));
  const fromMaster = categories
    .filter((item) => item.is_active && items.some((photo) => photo.category === item.name))
    .map((item) => item.name);
  const legacy = [...new Set(items.map((photo) => photo.category))].filter((name) => name && !known.has(name));
  const tabs = ["Semua", ...new Set([...fromMaster, ...legacy])];
  const shown = tab === "Semua" ? items : items.filter((photo) => photo.category === tab);
  const visible = expanded ? shown : shown.slice(0, INITIAL_LIMIT);
  const hasMore = shown.length > INITIAL_LIMIT;

  return (
    <section id="galeri" className="section-pad border-b border-slate-200 bg-navy text-white">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-amber">
              04 — Dokumentasi
            </span>
            <h2 className="mt-4 font-heading text-[clamp(2rem,4vw,3.4rem)] font-bold uppercase leading-none tracking-tight text-white">
              Di Lapangan.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-300">
            Catatan visual proses fabrikasi, pengiriman, instalasi, dan commissioning di lokasi proyek.
          </p>
        </div>

        <div className="mt-9 flex flex-wrap gap-x-5 gap-y-2 border-b border-white/15 pb-3">
          {tabs.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => { setTab(name); setExpanded(false); }}
              className={`border-b-2 pb-1 text-[11px] font-bold uppercase tracking-wider transition-colors ${
                tab === name ? "border-amber text-white" : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              {name} <span className="font-mono text-[10px] text-slate-500">
                {name === "Semua" ? items.length : items.filter((photo) => photo.category === name).length}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-px bg-slate-700 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(item)}
              className="group bg-navy text-left"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-800">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                  sizes="(max-width: 640px) 50vw, 25vw"
                  unoptimized
                />
                <span className="absolute bottom-0 left-0 bg-navy px-2 py-0.5 font-mono text-[9px] tabular-nums text-amber">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="px-3 py-3">
                <p className="truncate text-xs font-semibold text-slate-100">{item.title}</p>
                <p className="truncate font-mono text-[10px] uppercase tracking-wider text-slate-500">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>

        {hasMore && (
          <div className="mt-7 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="inline-flex items-center gap-2 border-2 border-white/40 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:border-amber hover:bg-amber hover:text-ink"
            >
              {expanded ? (
                <>Tampilkan Lebih Sedikit <ChevronUp size={15} /></>
              ) : (
                <>Lihat Semua Dokumentasi ({shown.length}) <ChevronDown size={15} /></>
              )}
            </button>
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Menampilkan {visible.length} dari {shown.length} foto
            </p>
          </div>
        )}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActive(null)}
        >
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => setActive(null)}
            className="absolute right-6 top-6 grid h-9 w-9 place-items-center border border-white/30 text-white hover:bg-white/10"
          >
            <X size={18} />
          </button>
          <div className="w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <div className="relative aspect-[16/10] border border-slate-700 bg-slate-900">
              <Image src={active.image} alt={active.title} fill className="object-contain" unoptimized />
            </div>
            <div className="mt-4 text-center">
              <p className="font-heading text-lg font-bold uppercase tracking-tight text-white">
                {active.title}
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                {active.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
