"use client";

import Image from "next/image";
import { useState } from "react";

import type { Project } from "@/lib/types";

export function Projects({ projects }: { projects: Project[] }) {
  const [selectedYear, setSelectedYear] = useState<number | "ALL">("ALL");

  // Group projects by year
  const grouped = projects.reduce<Record<number, Project[]>>((acc, project) => {
    const year = project.year;
    if (!acc[year]) acc[year] = [];
    acc[year].push(project);
    return acc;
  }, {});

  // Sort years descending (newest first)
  const years = Object.keys(grouped)
    .map(Number)
    .sort((a, b) => b - a);

  const displayedYears = selectedYear === "ALL" ? years : [selectedYear];

  const counterByYear: Record<number, number> = {};
  let running = 0;
  for (const year of years) {
    counterByYear[year] = running;
    running += grouped[year].length;
  }

  return (
    <section id="proyek" className="section-pad bg-white border-b border-slate-200">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">
              <span className="h-px w-8 bg-amber" />03 — Pengalaman Kerja
            </span>
            <h2 className="heading-section mt-4 uppercase">Proyek Yang Telah Dikerjakan.</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedYear("ALL")}
              className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                selectedYear === "ALL"
                  ? "bg-navy text-white font-bold"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Semua ({projects.length})
            </button>
            {years.map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => setSelectedYear(year)}
                className={`px-3 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                  selectedYear === year
                    ? "bg-navy text-white font-bold"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {year} ({grouped[year].length})
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 space-y-12">
          {displayedYears.map((year) => {
            const yearProjects = grouped[year];
            return (
              <div key={year} className="border-t-2 border-navy pt-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="bg-amber px-2.5 py-0.5 font-mono text-sm font-bold text-ink">
                      {year}
                    </span>
                    <h3 className="font-heading text-xl font-bold uppercase text-navy">
                      Tahun {year}
                    </h3>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    {yearProjects.length} PROYEK
                  </span>
                </div>

                <div className="divide-y divide-slate-200">
                  {yearProjects.map((project, index) => {
                    return (
                      <article
                        key={project.id}
                        className="group grid gap-3 py-5 md:grid-cols-[40px_minmax(0,1fr)_140px_140px] md:items-center md:gap-6"
                      >
                        <span className="font-mono text-xs font-semibold text-amber-dark">
                          {String(counterByYear[year] + index + 1).padStart(2, "0")}
                        </span>

                        <div className="min-w-0">
                          <h4 className="font-heading text-lg font-bold leading-tight tracking-tight text-navy sm:text-xl group-hover:text-amber-dark transition-colors">
                            {project.name}
                          </h4>
                          <p className="mt-1 text-xs leading-5 text-slate-600">
                            {project.scope}
                          </p>
                          <p className="mt-1 font-mono text-[11px] uppercase tracking-wide text-slate-400">
                            Mitra: <span className="font-semibold text-slate-600">{project.partner}</span>
                          </p>
                        </div>

                        <div>
                          <span className="inline-block border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-navy">
                            {project.location}
                          </span>
                        </div>

                        <div className="hidden md:block">
                          {project.image ? (
                            <div className="relative h-16 w-full overflow-hidden border border-slate-200 bg-slate-100">
                              <Image
                                src={project.image}
                                alt={project.name}
                                fill
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                sizes="140px"
                                unoptimized
                              />
                            </div>
                          ) : (
                            <div className="h-16 w-full bg-slate-100 flex items-center justify-center font-mono text-[10px] text-slate-400">
                              NO IMAGE
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
