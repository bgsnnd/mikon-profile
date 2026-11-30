"use client";

import { useActionState } from "react";
import { ArrowUpRight } from "lucide-react";

import { submitContactAction, type ActionState } from "@/app/actions";
import type { PublicCompany } from "@/lib/types";

const initial: ActionState = null;

export function Contact({ company }: { company: PublicCompany }) {
  const [state, action, pending] = useActionState(submitContactAction, initial);
  const wa = company.phone1.replace(/[^\d]/g, "");

  return (
    <section id="kontak" className="section-pad bg-white">
      <div className="container-site">
        <div className="grid gap-12 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <span className="eyebrow"><span className="h-px w-8 bg-amber" />05 — Kontak &amp; Penawaran</span>
            <h2 className="heading-section mt-4 uppercase">Diskusikan Proyek Anda.</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-slate-600">
              Sampaikan kebutuhan kapasitas plant, lingkup fabrikasi, dan lokasi proyek. Tim kami
              akan merespons dengan spesifikasi dan estimasi yang sesuai.
            </p>

            <div className="mt-9 divide-y divide-slate-200 border-y border-slate-200">
              <div className="grid grid-cols-[110px_1fr] gap-4 py-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Alamat
                </span>
                <span className="text-sm leading-6 text-slate-700">{company.address}</span>
              </div>
              <div className="grid grid-cols-[110px_1fr] gap-4 py-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Telepon
                </span>
                <div className="font-mono text-sm text-slate-700">
                  <a href={`tel:${company.phone1.replace(/[^\d+]/g, "")}`} className="block hover:text-navy">
                    {company.phone1}
                  </a>
                  <a href={`tel:${company.phone2.replace(/[^\d+]/g, "")}`} className="block hover:text-navy">
                    {company.phone2}
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-[110px_1fr] gap-4 py-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </span>
                <a href={`mailto:${company.email}`} className="text-sm font-medium text-slate-700 hover:text-navy">
                  {company.email}
                </a>
              </div>
              <div className="grid grid-cols-[110px_1fr] gap-4 py-4">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  WhatsApp
                </span>
                <a
                  href={`https://wa.me/62${wa.replace(/^0/, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-amber-dark hover:underline"
                >
                  Chat tim penjualan <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </div>

          <form action={action} className="md:col-span-7">
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="name">Nama Lengkap *</label>
                <input id="name" name="name" required className="field" placeholder="Nama lengkap" />
              </div>
              <div>
                <label className="field-label" htmlFor="company">Perusahaan / Instansi</label>
                <input id="company" name="company" className="field" placeholder="Nama perusahaan" />
              </div>
              <div>
                <label className="field-label" htmlFor="phone">Telepon / WhatsApp</label>
                <input id="phone" name="phone" className="field" placeholder="08xxxxxxxxxx" />
              </div>
              <div>
                <label className="field-label" htmlFor="email">Email</label>
                <input id="email" name="email" type="email" className="field" placeholder="nama@perusahaan.com" />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="message">Kebutuhan Proyek *</label>
                <textarea id="message" name="message" required rows={6} className="field resize-y" placeholder="Jelaskan kapasitas plant, lokasi, dan lingkup kerja yang dibutuhkan..." />
              </div>
            </div>

            {state && (
              <p className={`mt-4 border-l-2 px-4 py-2 text-sm font-medium ${
                state.ok ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-red-600 bg-red-50 text-red-800"
              }`}>
                {state.message}
              </p>
            )}

            <button type="submit" disabled={pending} className="mt-6 bg-navy px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-slate-700 disabled:opacity-60">
              {pending ? "Mengirim..." : "Kirim Permintaan Penawaran"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
