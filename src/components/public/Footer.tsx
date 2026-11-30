import Image from "next/image";
import Link from "next/link";

import type { Company, SettingMap } from "@/lib/types";

export function Footer({ company, settings }: { company: Company; settings: SettingMap }) {
  return (
    <footer className="bg-ink text-slate-400">
      <div className="container-site grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Image
            src={company.logo || "/mikon-logo.png"}
            alt="Logo MIKON"
            width={150}
            height={46}
            className="h-10 w-auto object-contain brightness-0 invert"
            unoptimized
          />
          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
            Kontraktor, fabrikator, dan supplier peralatan konstruksi — batching plant, stone
            crusher, silo, dan sistem otomasi industri.
          </p>
          <p className="mt-5 font-mono text-[10px] uppercase tracking-widest text-slate-500">
            {settings.footer_note}
          </p>
        </div>

        <div className="md:col-span-3">
          <p className="border-b border-slate-700 pb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white">
            Navigasi
          </p>
          <nav className="mt-4 flex flex-col gap-2.5 text-sm">
            {[
              ["#tentang", "Profil Perusahaan"],
              ["#produk", "Katalog Produk"],
              ["#proyek", "Pengalaman Kerja"],
              ["#galeri", "Dokumentasi"],
              ["#kontak", "Kontak"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="transition-colors hover:text-white">{label}</a>
            ))}
          </nav>
        </div>

        <div className="md:col-span-4">
          <p className="border-b border-slate-700 pb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-white">
            Kontak
          </p>
          <div className="mt-4 space-y-2.5 text-sm">
            <a href={`tel:${company.phone1.replace(/[^\d+]/g, "")}`} className="block font-mono hover:text-white">{company.phone1}</a>
            <a href={`tel:${company.phone2.replace(/[^\d+]/g, "")}`} className="block font-mono hover:text-white">{company.phone2}</a>
            <a href={`mailto:${company.email}`} className="block hover:text-white">{company.email}</a>
            <p className="pt-1 text-xs leading-6 text-slate-500">{company.address}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="container-site flex flex-col gap-2 py-5 font-mono text-[10px] uppercase tracking-wider sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
          <Link href="/admin/login" className="hover:text-white">Admin Portal</Link>
        </div>
      </div>
    </footer>
  );
}
