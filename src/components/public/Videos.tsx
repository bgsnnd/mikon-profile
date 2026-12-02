"use client";

import Image from "next/image";
import { useState } from "react";
import { ExternalLink, Play, X } from "lucide-react";

import type { Video } from "@/lib/types";
import { youtubeEmbed, youtubeId, youtubeThumbnail, youtubeWatch } from "@/lib/youtube";

function isFileVideo(item: Video): boolean {
  return item.source === "file" || item.video_url.startsWith("/uploads/");
}

export function Videos({ items }: { items: Video[] }) {
  const [active, setActive] = useState<Video | null>(null);

  if (items.length === 0) return null;

  const activeFile = active ? isFileVideo(active) : false;
  const activeYtId = active && !activeFile ? youtubeId(active.video_url) : null;

  return (
    <section id="video" className="section-pad border-b border-slate-200 bg-[#f4f5f7]">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-dark">
              05 — Video Dokumentasi
            </span>
            <h2 className="mt-4 font-heading text-[clamp(2rem,4vw,3.4rem)] font-bold uppercase leading-none tracking-tight text-navy">
              Lihat Kami Bekerja.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-600">
            Rekaman proses fabrikasi, pengiriman unit, instalasi di lokasi, hingga uji coba
            produksi batching plant dan stone crusher.
          </p>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            const file = isFileVideo(item);
            const id = !file ? youtubeId(item.video_url) : null;
            const thumb = item.thumbnail || (id ? youtubeThumbnail(id) : "");
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(item)}
                className="group border border-slate-200 bg-white text-left transition hover:border-navy hover:shadow-md"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                  {thumb ? (
                    <Image
                      src={thumb}
                      alt={item.title}
                      fill
                      className="object-cover opacity-90 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      unoptimized
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center bg-slate-800 text-slate-500">
                      <Play size={28} />
                    </div>
                  )}
                  <span className="absolute inset-0 grid place-items-center bg-black/25 transition group-hover:bg-black/40">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-amber text-ink shadow-lg transition group-hover:scale-110">
                      <Play size={20} fill="currentColor" />
                    </span>
                  </span>
                  <span className="absolute bottom-0 left-0 bg-navy px-2 py-0.5 font-mono text-[9px] tabular-nums text-amber">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {file && (
                    <span className="absolute right-2 top-2 bg-black/60 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white">
                      MP4
                    </span>
                  )}
                </div>
                <div className="px-4 py-4">
                  <p className="line-clamp-2 font-heading text-sm font-bold uppercase leading-snug tracking-tight text-navy">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-500">
                      {item.description}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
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
            className="absolute right-5 top-5 grid h-9 w-9 place-items-center border border-white/30 text-white hover:bg-white/10"
          >
            <X size={18} />
          </button>
          <div className="w-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <div className="relative aspect-video w-full border border-slate-700 bg-black">
              {activeFile ? (
                <video
                  src={active.video_url}
                  poster={active.thumbnail || undefined}
                  className="absolute inset-0 h-full w-full"
                  controls
                  autoPlay
                  playsInline
                />
              ) : activeYtId ? (
                <iframe
                  src={youtubeEmbed(activeYtId)}
                  title={active.title}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <div className="grid h-full place-items-center px-6 text-center text-sm text-slate-300">
                  Tautan video tidak valid.
                </div>
              )}
            </div>
            <div className="mt-4 flex flex-col gap-2 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
              <div>
                <p className="font-heading text-base font-bold uppercase tracking-tight text-white">
                  {active.title}
                </p>
                {active.description && (
                  <p className="mt-1 text-xs text-slate-400">{active.description}</p>
                )}
              </div>
              {!activeFile && activeYtId && (
                <a
                  href={youtubeWatch(activeYtId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 border border-white/30 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-white/10"
                >
                  Buka di YouTube <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
