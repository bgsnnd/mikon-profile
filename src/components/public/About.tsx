import { WorkAreaMap } from "@/components/public/WorkAreaMap";
import type { Company } from "@/lib/types";

export function About({ company, workingArea }: { company: Company; workingArea: string }) {
  const cities = workingArea.split(",").map((city) => city.trim()).filter(Boolean);
  const missions = Array.isArray(company.mission) ? company.mission : [];

  const legal = [
    ["Nama Perusahaan", company.name, false],
    ["Bidang Usaha", company.business_field, false],
    ["NIB", company.nib, true],
    ["NPWP", company.npwp, true],
    ["Akte Notaris", company.notary, false],
    ["Email Resmi", company.email, false],
  ] as const;

  return (
    <section id="tentang" className="section-pad border-b border-slate-200 bg-white">
      <div className="container-site">
        <div className="grid gap-10 md:grid-cols-12 md:gap-14">
          <div className="md:col-span-5">
            <span className="eyebrow"><span className="h-px w-8 bg-amber" />01 — Profil Perusahaan</span>
            <h2 className="heading-section mt-5 uppercase">Mitra Fabrikasi &amp; Konstruksi Industri Beton.</h2>

            <div className="mt-10 border border-slate-200">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-600">
                  Data Legalitas
                </p>
                <span className="font-mono text-[10px] text-slate-400">01/01</span>
              </div>
              <dl className="divide-y divide-slate-200">
                {legal.map(([label, value, mono]) => (
                  <div key={label} className="grid grid-cols-[1fr_auto] gap-4 px-4 py-3">
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className={`max-w-[60%] text-right text-xs font-semibold text-navy ${mono ? "font-mono" : ""}`}>
                      {value || "-"}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="space-y-10 md:col-span-7">
            <p className="max-w-2xl text-base leading-8 text-slate-700">{company.about}</p>

            <div className="border-l-2 border-amber pl-5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-amber-dark">
                Visi
              </p>
              <p className="mt-2 font-heading text-xl font-semibold leading-snug text-navy sm:text-2xl">
                {company.vision}
              </p>
            </div>

            <div>
              <p className="border-b border-slate-300 pb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                Misi — {String(missions.length).padStart(2, "0")} Poin
              </p>
              <div className="divide-y divide-slate-200">
                {missions.map((item, index) => (
                  <div key={index} className="grid grid-cols-[32px_1fr] gap-3 py-3.5">
                    <span className="font-mono text-xs font-semibold text-amber-dark">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <p className="text-sm leading-6 text-slate-700">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {cities.length > 0 && (
          <div className="mt-14 border-t border-navy pt-6">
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
