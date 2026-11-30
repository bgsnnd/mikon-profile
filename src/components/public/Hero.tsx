import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import type { PublicCompany, SettingMap } from "@/lib/types";

export function Hero({ company, settings }: { company: PublicCompany; settings: SettingMap }) {
  const specs = [
    { label: "Proyek Selesai", value: settings.stats_projects || "18" },
    { label: "Wilayah Layanan", value: settings.stats_cities || "12" },
    { label: "Tahun Operasional", value: settings.stats_years || "3+" },
    { label: "Tenaga Teknis", value: settings.stats_team || "40+" },
  ];

  return (
    <section id="beranda" className="bg-navy pt-[var(--header-h)] text-white">
      <div className="grid md:min-h-[520px] lg:min-h-[calc(100vh-var(--header-h)-88px)] md:grid-cols-12">
        <div className="flex flex-col justify-center px-6 py-10 md:col-span-6 md:px-10 md:py-12 lg:col-span-6 lg:pl-[max(2.5rem,calc((100vw-1240px)/2+1.5rem))] lg:pr-12">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-amber" />
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-amber">
              {company.tagline || "Batching Plant Contractor & Supplier"}
            </p>
          </div>

          <h1 className="mt-5 max-w-2xl text-[clamp(2.2rem,4.6vw,4.5rem)] font-bold uppercase leading-[0.94] tracking-[-0.03em]">
            Kami bangun plant yang <span className="text-amber">siap produksi.</span>
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300 lg:text-[15px]">
            Fabrikasi batching plant, stone crusher, silo, dan sistem otomasi PLC/HMI — dari
            workshop di Mojokerto sampai commissioning di lokasi proyek Anda.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#kontak"
              className="inline-flex items-center gap-2 bg-amber px-5 py-3 text-xs font-bold uppercase tracking-widest text-ink transition hover:bg-[#ffc976]"
            >
              Konsultasi Proyek <ArrowUpRight size={15} />
            </a>
            <a
              href="#produk"
              className="inline-flex items-center border-2 border-white/60 px-5 py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:border-white hover:bg-white hover:text-navy"
            >
              Lihat Katalog
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            <span className="whitespace-nowrap">{company.name}</span>
            <span aria-hidden="true" className="text-amber">/</span>
            <span className="whitespace-nowrap">Gondang, Mojokerto</span>
            <span aria-hidden="true" className="text-amber">/</span>
            <span className="whitespace-nowrap">NIB {company.nib}</span>
          </div>
        </div>

        <div className="relative min-h-[280px] overflow-hidden border-t border-white/15 md:col-span-6 md:min-h-0 md:border-l md:border-t-0 lg:col-span-6">
          <Image
            src={company.hero_image || "/uploads/hero-plant.jpg"}
            alt="Instalasi batching plant dan silo semen CV. Srity Mitra Konstruksi"
            fill
            className="object-cover object-center"
            sizes="(max-width: 768px) 100vw, 50vw"
            unoptimized
            priority
          />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink/90 via-ink/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-5 py-4">
            <div className="border-l-2 border-amber pl-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-amber">
                Dokumentasi Lapangan
              </p>
              <p className="mt-0.5 font-heading text-base font-bold uppercase tracking-tight text-white">
                Batching Plant &amp; Silo 60 Ton — Ponorogo
              </p>
            </div>
            <span className="bg-navy/90 px-2.5 py-1 font-mono text-[10px] tabular-nums text-amber">
              2026
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[#142b55]">
        <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-px bg-white/15 sm:grid-cols-4">
          {specs.map((spec) => (
            <div key={spec.label} className="bg-[#142b55] px-6 py-4">
              <p className="font-heading text-2xl font-bold tabular-nums tracking-tight text-amber">
                {spec.value}
              </p>
              <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                {spec.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
