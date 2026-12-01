"use client";

import Image from "next/image";
import { useState } from "react";

import type { Category, Product } from "@/lib/types";

export function Products({
  products,
  categories = [],
}: {
  products: Product[];
  categories?: Category[];
}) {
  const known = new Set(categories.map((item) => item.name));
  const fromMaster = categories
    .filter((item) => item.is_active && products.some((p) => p.category === item.name))
    .map((item) => item.name);
  const legacy = [...new Set(products.map((p) => p.category))].filter((name) => name && !known.has(name));
  const tabs = ["Semua", ...new Set([...fromMaster, ...legacy])];
  const [active, setActive] = useState("Semua");
  const filtered = active === "Semua" ? products : products.filter((p) => p.category === active);

  return (
    <section id="produk" className="section-pad border-b border-slate-200 bg-slate-50">
      <div className="container-site">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <span className="eyebrow"><span className="h-px w-8 bg-amber" />02 — Katalog Peralatan</span>
            <h2 className="heading-section mt-4 uppercase">Mesin &amp; Sistem Plant.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-600">
            Peralatan yang kami fabrikasi, pasang, dan commissioning sesuai spesifikasi kapasitas
            serta kondisi lapangan proyek Anda.
          </p>
        </div>

        <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 border-b border-slate-300 pb-3">
          {tabs.map((category) => {
            const selected = active === category;
            const count = category === "Semua" ? products.length : products.filter((p) => p.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActive(category)}
                className={`border-b-2 pb-1 text-xs font-bold uppercase tracking-wider transition-colors ${
                  selected
                    ? "border-amber text-navy"
                    : "border-transparent text-slate-500 hover:text-navy"
                }`}
              >
                {category} <span className="font-mono text-[10px] text-slate-400">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <article key={product.id} className="group">
              <div className="relative aspect-[4/3] overflow-hidden border border-slate-200 bg-slate-200">
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    unoptimized
                  />
                ) : (
                  <div className="grid h-full place-items-center font-mono text-xs text-slate-400">
                    NO IMAGE
                  </div>
                )}
                <span className="absolute bottom-0 left-0 bg-navy px-2 py-1 font-mono text-[9px] uppercase tracking-widest text-amber">
                  {product.code || product.category}
                </span>
              </div>
              <h3 className="mt-3 font-heading text-lg font-bold tracking-tight text-navy">
                {product.name}
              </h3>
              <p className="mt-1 text-[13px] leading-6 text-slate-600">{product.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
