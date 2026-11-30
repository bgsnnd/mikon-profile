import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Mail } from "lucide-react";

import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function AdminDashboard() {
  const user = await requireAdmin();
  const data = await getAdminData();
  const unread = data.messages.filter((message) => !message.is_read).length;

  const metrics = [
    {
      label: "Produk Aktif",
      value: data.products.filter((p) => p.is_active).length,
      meta: `${data.products.length} total katalog`,
      href: "/admin/products",
    },
    {
      label: "Pengalaman Proyek",
      value: data.projects.filter((p) => p.is_active).length,
      meta: `${data.projects.length} total tercatat`,
      href: "/admin/projects",
    },
    {
      label: "Foto Dokumentasi",
      value: data.gallery.filter((g) => g.is_active).length,
      meta: `${data.gallery.length} total galeri`,
      href: "/admin/gallery",
    },
    {
      label: "Pesan Belum Dibaca",
      value: unread,
      meta: `${data.messages.length} total pesan masuk`,
      href: "/admin/inbox",
    },
  ];

  return (
    <AdminShell
      active="dashboard"
      title="Ringkasan"
      subtitle={`Terakhir diperbarui ${new Date(data.company.updated_at).toLocaleDateString("id-ID", { dateStyle: "medium" })}`}
      user={user}
    >
      <div className="grid grid-cols-2 divide-x divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white sm:grid-cols-4 sm:divide-y-0">
        {metrics.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="block p-5 transition hover:bg-slate-50"
          >
            <p className="text-xs font-medium text-slate-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums tracking-tight text-navy">
              {item.value}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">{item.meta}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-navy">Pesan Masuk Terbaru</h2>
            <Link href="/admin/inbox" className="text-xs font-medium text-amber-dark hover:underline">
              Lihat semua
            </Link>
          </div>
          {data.messages.length === 0 ? (
            <div className="p-8 text-center">
              <Mail size={22} className="mx-auto text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">Belum ada pesan masuk dari website.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.messages.slice(0, 5).map((message) => (
                <Link
                  key={message.id}
                  href="/admin/inbox"
                  className="flex items-start justify-between gap-4 px-5 py-3.5 transition hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!message.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-amber" />}
                      <p className="truncate text-sm font-semibold text-navy">{message.name}</p>
                      {message.company && (
                        <span className="truncate text-xs text-slate-400">· {message.company}</span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{message.message}</p>
                  </div>
                  <span className="shrink-0 text-[11px] text-slate-400">
                    {new Date(message.created_at).toLocaleDateString("id-ID")}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-navy">Status Profil Perusahaan</h2>
            <Link href="/admin/company" className="text-xs font-medium text-amber-dark hover:underline">
              Edit profil
            </Link>
          </div>
          <div className="divide-y divide-slate-100 px-5">
            <div className="flex items-center justify-between gap-3 py-3 text-xs">
              <span className="flex items-center gap-2 text-slate-500">
                <Building2 size={14} className="text-slate-400" /> Nama Perusahaan
              </span>
              <span className="font-medium text-navy">{data.company.name}</span>
            </div>
            <div className="flex items-center justify-between gap-3 py-3 text-xs">
              <span className="text-slate-500">NIB</span>
              <span className="font-mono text-slate-700">{data.company.nib || "-"}</span>
            </div>
            <div className="flex items-center justify-between gap-3 py-3 text-xs">
              <span className="text-slate-500">NPWP</span>
              <span className="font-mono text-slate-700">{data.company.npwp || "-"}</span>
            </div>
            <div className="flex items-center justify-between gap-3 py-3 text-xs">
              <span className="text-slate-500">Status Publikasi</span>
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <CheckCircle2 size={13} /> Tayang
              </span>
            </div>
          </div>
          <div className="border-t border-slate-200 bg-slate-50 p-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Pintasan Pengelolaan
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                ["/admin/products", "Kelola Produk"],
                ["/admin/projects", "Kelola Proyek"],
                ["/admin/gallery", "Upload Galeri"],
                ["/admin/work-areas", "Kelola Wilayah"],
                ["/admin/account", "Ganti Password"],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-navy hover:text-navy"
                >
                  {label} <ArrowRight size={13} className="text-slate-400" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
