import { WorkAreaMap } from "@/components/public/WorkAreaMap";
import type { Company } from "@/lib/types";

export function About({ company, workingArea }: { company: Company; workingArea: string }) {
  const cities = workingArea.split(",").map((city) => city.trim()).filter(Boolean);
  const missions = Array.isArray(company.mission) ? company.mission : [];

  const highlights = [
    ["Layanan Utama", "Fabrikasi, Instalasi & Commissioning"],
    ["Sektor Industri", "Readymix, Precast & Infrastruktur"],
    ["Basis Workshop", "Gondang, Mojokerto"],
  ] as const;

  return (
    <section id="tentang" className="section-pad border-b border-slate-200 bg-white">
      <div className="container-site">
        <div className="max-w-3xl">
          <span className="eyebrow">
            <span className="h-px w-8 bg-amber" />01 — Profil Perusahaan
          </span>
          <h2 className="heading-section mt-4 uppercase">
            Mitra Fabrikasi &amp; Konstruksi Industri Beton.
          </h2>
        </div>

        <div className="mt-10 grid items-start gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Profil Singkat
            </p>
            <p className="mt-4 text-[15px] leading-8 text-slate-700">{company.about}</p>

            <div className="mt-8 grid gap-5 border-t border-slate-200 pt-6 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
              {highlights.map(([label, value]) => (
                <div key={label}>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    {label}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold leading-5 text-navy">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 p-7 sm:p-10 md:col-span-7">
            <div className="flex items-center gap-2.5">
              <span className="h-[2px] w-6 bg-amber" />
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-amber-dark">
                Visi
              </p>
            </div>
            <p className="mt-4 font-heading text-xl font-semibold leading-snug text-navy sm:text-2xl">
              {company.vision}
            </p>

            <div className="my-8 h-px bg-slate-200" />

            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Misi — {String(missions.length).padStart(2, "0")} Poin
            </p>
            <div className="mt-5 space-y-4">
              {missions.map((item, index) => (
                <div key={index} className="grid grid-cols-[30px_1fr] gap-3">
                  <span className="font-mono text-xs font-semibold text-amber-dark">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-sm leading-6 text-slate-700">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {cities.length > 0 && (
          <div className="mt-14 pt-2">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-amber-dark">
                  Jangkauan Operasional
                </p>
                <h3 className="mt-1 font-heading text-2xl font-bold uppercase tracking-tight text-navy">
                  Wilayah Kerja — {cities.length} Kota
                </h3>
              </div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                Jawa · Sulawesi · NTT · Papua
              </p>
            </div>
            <div className="mt-6">
              <WorkAreaMap cities={cities} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
