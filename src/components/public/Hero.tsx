import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

import type { Company, SettingMap } from "@/lib/types";

export function Hero({ company, settings }: { company: Company; settings: SettingMap }) {
  const specs = [
    { label: "Proyek Selesai", value: settings.stats_projects || "18" },
    { label: "Wilayah Layanan", value: settings.stats_cities || "12" },
    { label: "Tahun Operasional", value: settings.stats_years || "3+" },
    { label: "Tenaga Teknis", value: settings.stats_team || "40+" },
  ];

  return (
    <section id="beranda" className="relative min-h-[calc(100vh-var(--header-h))] overflow-hidden bg-navy text-white">
      <div className="absolute inset-0">
        <Image
          src={company.hero_image || "/uploads/seed/batching-plant-pati.jpg"}
          alt="Batching Plant MIKON"
          fill
          className="object-cover"
          unoptimized
          priority
        />
        <div className="absolute inset-0 bg-navy/85" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100vh-var(--header-h))] max-w-[1240px] flex-col justify-center px-6 py-20">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-amber">
          {company.tagline || "Batching Plant Contractor & Supplier"}
        </p>

        <h1 className="mt-6 max-w-4xl text-[clamp(2.6rem,6.2vw,6rem)] font-bold uppercase leading-[0.92] tracking-[-0.035em] text-white">
          Kami bangun plant yang <span className="text-amber">siap produksi.</span>
        </h1>

        <p className="mt-7 max-w-xl text-base leading-8 text-slate-200">
          Fabrikasi batching plant, stone crusher, silo, dan sistem otomasi PLC/HMI — dari workshop
          di Mojokerto sampai commissioning di lokasi proyek Anda.
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <a
            href="#kontak"
            className="inline-flex items-center gap-2 bg-amber px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-ink transition hover:bg-[#ffc976]"
          >
            Konsultasi Proyek <ArrowUpRight size={16} />
          </a>
          <a
            href="#produk"
            className="inline-flex items-center border-2 border-white/70 px-6 py-3.5 text-xs font-bold uppercase tracking-widest text-white transition hover:border-white hover:bg-white hover:text-navy"
          >
            Lihat Katalog
          </a>
        </div>

        <div className="mt-16 grid max-w-3xl grid-cols-2 gap-px bg-white/20 border border-white/20 sm:grid-cols-4">
          {specs.map((spec) => (
            <div key={spec.label} className="bg-navy/70 px-4 py-4 backdrop-blur-sm">
              <p className="font-heading text-2xl font-bold tabular-nums text-amber">{spec.value}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-300">
                {spec.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 right-6 hidden font-mono text-[10px] uppercase tracking-widest text-white/50 md:block">
        {company.name} — {new Date().getFullYear()}
      </div>
    </section>
  );
}
