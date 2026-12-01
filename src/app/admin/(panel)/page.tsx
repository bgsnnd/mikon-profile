import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Mail } from "lucide-react";

import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function AdminDashboard() {
  const user = await requireAdmin();
  const data = await getAdminData();
  const unread = data.messages.filter((message) => !message.is_read).length;
  const activeProducts = data.products.filter((p) => p.is_active).length;
  const activeProjects = data.projects.filter((p) => p.is_active).length;
  const recentItems = [
    ...data.products.map((p) => ({ ...p, type: "Produk", link: "/admin/products" })),
    ...data.projects.map((p) => ({ ...p, type: "Proyek", link: "/admin/projects" })),
  ]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  const metrics = [
    {
      label: "Produk Aktif",
      value: activeProducts,
      meta: `${data.products.length - activeProducts} nonaktif`,
      href: "/admin/products",
    },
    {
      label: "Proyek Aktif",
      value: activeProjects,
      meta: `${data.projects.length - activeProjects} nonaktif`,
      href: "/admin/projects",
    },
    {
      label: "Galeri",
      value: data.gallery.length,
      meta: "foto terdokumentasi",
      href: "/admin/gallery",
    },
    {
      label: "Pesan Masuk",
      value: unread,
      meta: `${data.messages.length} total pesan`,
      href: "/admin/inbox",
    },
    {
      label: "Kunjungan Hari Ini",
      value: data.visits.today,
      meta: "4 digit terakhir IP hash",
      href: "/",
    },
    {
      label: "Kunjungan Bulan Ini",
      value: data.visits.month,
      meta: `${data.visits.total} total sejak rilis`,
      href: "/",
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
        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-navy">Update Terakhir</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {recentItems.map((item) => (
              <Link key={item.id} href={item.link} className="flex items-center justify-between gap-4 px-5 py-3 transition hover:bg-slate-50">
                <span className="truncate text-xs font-medium text-navy">{item.name}</span>
                <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-500">{item.type}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-navy">Pesan Masuk Terbaru</h2>
            <Link href="/admin/inbox" className="text-xs font-medium text-amber-dark hover:underline">Lihat semua</Link>
          </div>
          {data.messages.length === 0 ? (
            <div className="p-8 text-center"><Mail size={22} className="mx-auto text-slate-300" /></div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.messages.slice(0, 5).map((message) => (
                <Link key={message.id} href="/admin/inbox" className="block px-5 py-3.5 transition hover:bg-slate-50">
                  <div className="flex items-center gap-2">
                    {!message.is_read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />}
                    <p className="truncate text-xs font-semibold text-navy">{message.name}</p>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-slate-500">{message.message}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-navy">Status Profil</h2>
            <Link href="/admin/company" className="text-xs font-medium text-amber-dark hover:underline">Edit</Link>
          </div>
          <div className="divide-y divide-slate-100 px-5">
            <div className="flex items-center justify-between py-3 text-xs">
              <span className="text-slate-500">Nama Perusahaan</span>
              <span className="font-medium text-navy truncate ml-4">{data.company.name}</span>
            </div>
            <div className="flex items-center justify-between py-3 text-xs">
              <span className="text-slate-500">Publikasi</span>
              <span className="text-emerald-700 font-bold">● Tayang</span>
            </div>
          </div>
          <div className="border-t border-slate-200 bg-slate-50 p-4">
             <div className="grid grid-cols-2 gap-2">
              {["/admin/products", "/admin/projects", "/admin/gallery", "/admin/categories"].map((href) => (
                <Link key={href} href={href} className="flex items-center justify-between rounded bg-white border border-slate-200 px-3 py-2 text-[11px] font-medium hover:border-navy">
                  {href.split('/').pop()?.toUpperCase()} <ArrowRight size={12} />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
