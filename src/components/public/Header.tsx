"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import type { PublicCompany } from "@/lib/types";

const links = [
  { href: "#tentang", label: "Tentang" },
  { href: "#produk", label: "Produk" },
  { href: "#proyek", label: "Proyek" },
  { href: "#galeri", label: "Galeri" },
  { href: "#kontak", label: "Kontak" },
];

export function Header({ company, hasVideos = false }: { company: PublicCompany; hasVideos?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navLinks = hasVideos
    ? [...links.slice(0, 4), { href: "#video", label: "Video" }, ...links.slice(4)]
    : links;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b bg-white transition-shadow ${
        scrolled ? "border-slate-200 shadow-sm" : "border-slate-200/70"
      }`}
    >
      <div className="mx-auto flex h-[var(--header-h)] max-w-[1240px] items-center justify-between gap-8 px-6">
        <Link href="#beranda" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <Image
            src={company.logo || "/mikon-logo.png"}
            alt="Logo MIKON"
            width={120}
            height={40}
            className="h-9 w-auto object-contain"
            unoptimized
            priority
          />
          <div className="hidden border-l border-slate-200 pl-3 sm:block">
            <p className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-navy">
              CV. Srity Mitra Konstruksi
            </p>
            <p className="font-mono text-[10px] uppercase tracking-wide text-slate-500">
              Batching Plant · Mechanical · Electrical
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-heading text-sm font-semibold uppercase tracking-[0.08em] text-slate-600 transition-colors hover:text-navy"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <a
            href={`tel:${company.phone1.replace(/[^\d+]/g, "")}`}
            className="font-mono text-xs text-slate-600 hover:text-navy"
          >
            {company.phone1}
          </a>
          <a
            href="#kontak"
            className="border border-navy bg-navy px-4 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-steel"
          >
            Minta Penawaran
          </a>
        </div>

        <button
          type="button"
          aria-label="Buka menu"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="grid h-9 w-9 place-items-center border border-slate-300 text-navy lg:hidden"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-slate-200 bg-white px-6 pb-5 pt-2 lg:hidden">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block border-b border-slate-100 py-3 font-heading text-sm font-semibold uppercase tracking-wider text-slate-700"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#kontak"
            onClick={() => setOpen(false)}
            className="mt-4 block border border-navy bg-navy px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wide text-white"
          >
            Minta Penawaran
          </a>
        </nav>
      )}
    </header>
  );
}
