"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  ExternalLink,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  Package,
  Settings,
  Tags,
  Users,
  Video,
  X,
} from "lucide-react";

import { logoutAction } from "@/app/actions";
import { NAV_SECTIONS } from "@/lib/constants";

const icons = {
  dashboard: LayoutDashboard,
  company: Building2,
  products: Package,
  categories: Tags,
  projects: BriefcaseBusiness,
  gallery: Images,
  workAreas: MapPinned,
  inbox: Inbox,
  account: Settings,
  clients: Users,
  videos: Video,
};

export function AdminShell({
  active,
  title,
  subtitle,
  user,
  children,
}: {
  active: (typeof NAV_SECTIONS)[number]["key"];
  title: string;
  subtitle?: string;
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section) => {
          const Icon = icons[section.key];
          const isActive = section.key === active;
          return (
            <Link
              key={section.key}
              href={section.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium transition ${
                isActive
                  ? "bg-navy text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-navy"
              }`}
            >
              <Icon size={16} className={isActive ? "text-amber" : "text-slate-400"} />
              {section.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 p-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-100 hover:text-navy"
        >
          <ExternalLink size={16} className="text-slate-400" /> Lihat Website Publik
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={16} /> Keluar
          </button>
        </form>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f4f5f7] text-ink">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-4">
          <Image
            src="/mikon-logo.png"
            alt="Logo MIKON"
            width={110}
            height={34}
            className="h-7 w-auto object-contain"
            unoptimized
          />
          <span className="border-l border-slate-200 pl-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            CMS
          </span>
        </div>
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
              <div className="flex items-center gap-2">
                <Image
                  src="/mikon-logo.png"
                  alt="Logo MIKON"
                  width={100}
                  height={30}
                  className="h-7 w-auto object-contain"
                  unoptimized
                />
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  CMS
                </span>
              </div>
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={() => setMobileOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            {navContent}
          </aside>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Menu"
              onClick={() => setMobileOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-md border border-slate-200 text-navy lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-navy sm:text-base">{title}</h1>
              {subtitle && <p className="hidden text-xs text-slate-500 sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition:hover:bg-slate-50 hover:text-navy sm:inline-flex"
            >
              <ExternalLink size={13} /> Website
            </Link>
            <div className="flex items-center gap-2.5 border-l border-slate-200 pl-4">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-navy">{user.name}</p>
                <p className="text-[11px] text-slate-400">{user.email}</p>
              </div>
              <div className="grid h-8 w-8 place-items-center rounded-md bg-navy text-xs font-bold text-amber">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        <main className="p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}