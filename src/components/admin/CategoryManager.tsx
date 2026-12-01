"use client";

import { useMemo, useState } from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Save, X } from "lucide-react";

import { deleteCategoryAction, saveCategoryAction, type ActionState } from "@/app/actions";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FormStatus } from "@/components/admin/FormStatus";
import type { Category, GalleryItem, Product } from "@/lib/types";

const initial: ActionState = null;

export function CategoryManager({
  categories,
  products,
  gallery,
}: {
  categories: Category[];
  products: Product[];
  gallery: GalleryItem[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [state, action, pending] = useActionState(saveCategoryAction, initial);

  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const usage = useMemo(() => {
    const counts = new Map<string, number>();
    const bump = (key: string) => counts.set(key, (counts.get(key) || 0) + 1);
    for (const item of products) bump(`product:${item.category}`);
    for (const item of gallery) bump(`gallery:${item.category}`);
    return counts;
  }, [products, gallery]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return categories.filter((item) => {
      if (kind !== "all" && item.kind !== kind) return false;
      if (status === "active" && !item.is_active) return false;
      if (status === "inactive" && item.is_active) return false;
      return !needle || item.name.toLowerCase().includes(needle);
    });
  }, [categories, query, kind, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const shown = filtered.slice((safePage - 1) * perPage, safePage * perPage);
  const isOpen = editing !== null || creating;

  function open(item?: Category) {
    setEditing(item || null);
    setCreating(!item);
  }

  function close() {
    setEditing(null);
    setCreating(false);
  }

  function resetFilters() {
    setQuery("");
    setKind("all");
    setStatus("all");
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
          {filtered.length} dari {categories.length} kategori
        </p>
        <button type="button" onClick={() => open()} className="btn btn-primary">
          <Plus size={15} /> Tambah Kategori
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3 border border-slate-200 bg-white p-4">
        <div className="min-w-[220px] flex-1">
          <label className="field-label" htmlFor="category-search">Cari kategori</label>
          <input
            id="category-search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
            placeholder="Nama kategori..."
            className="field"
          />
        </div>
        <div className="w-full sm:w-40">
          <label className="field-label" htmlFor="category-kind">Jenis</label>
          <select id="category-kind" value={kind} onChange={(event) => { setKind(event.target.value); setPage(1); }} className="field">
            <option value="all">Semua jenis</option>
            <option value="product">Produk</option>
            <option value="gallery">Galeri</option>
          </select>
        </div>
        <div className="w-full sm:w-40">
          <label className="field-label" htmlFor="category-status">Status</label>
          <select id="category-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="field">
            <option value="all">Semua status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
        <button type="button" onClick={resetFilters} className="btn btn-secondary">Reset</button>
      </div>

      {isOpen && (
        <form key={editing?.id ?? "new"} action={action} className="border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy">{editing ? "Edit" : "Tambah"} Kategori</h2>
            <button type="button" onClick={close} aria-label="Tutup" className="btn btn-ghost btn-sm"><X size={17} /></button>
          </div>
          <FormStatus state={state} />
          <input type="hidden" name="id" value={editing?.id || ""} />

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="field-label" htmlFor="category-form-kind">Jenis</label>
              <select
                id="category-form-kind"
                name="kind"
                defaultValue={editing?.kind || "product"}
                disabled={Boolean(editing)}
                className="field disabled:bg-slate-100"
              >
                <option value="product">Produk</option>
                <option value="gallery">Galeri</option>
              </select>
              {editing && <input type="hidden" name="kind" value={editing.kind} />}
            </div>
            <div>
              <label className="field-label" htmlFor="category-form-name">Nama Kategori</label>
              <input
                id="category-form-name"
                name="name"
                required
                maxLength={100}
                defaultValue={editing?.name || ""}
                placeholder="Mis. Concrete Plant"
                className="field"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="category-form-order">Urutan</label>
              <input
                id="category-form-order"
                name="sort_order"
                type="number"
                required
                defaultValue={editing?.sort_order ?? categories.length}
                className="field"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="category-form-status">Status Tayang</label>
              <select id="category-form-status" name="is_active" defaultValue={String(editing?.is_active ?? 1)} className="field">
                <option value="1">Aktif — tampil di filter</option>
                <option value="0">Nonaktif — sembunyikan</option>
              </select>
            </div>
          </div>

          <p className="mt-4 bg-slate-50 p-3 font-mono text-[10px] leading-5 text-slate-500">
            Mengganti nama kategori akan otomatis memperbarui produk/galeri yang memakainya. Jenis kategori tidak bisa diubah. Kategori yang masih dipakai tidak bisa dihapus.
          </p>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-5">
            <button type="button" onClick={close} className="btn btn-secondary">Batal</button>
            <button type="submit" disabled={pending} className="btn btn-primary">
              <Save size={15} /> {pending ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-hidden border border-slate-200 bg-white">
        {shown.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            {categories.length === 0 ? "Belum ada kategori. Tambahkan yang pertama." : "Tidak ada kategori yang cocok dengan filter."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Nama</th>
                  <th className="px-5 py-3 font-semibold">Jenis</th>
                  <th className="px-5 py-3 font-semibold">Dipakai</th>
                  <th className="px-5 py-3 font-semibold">Urutan</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-semibold text-navy">{item.name}</td>
                    <td className="px-5 py-3">
                      <span className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        item.kind === "product"
                          ? "border-navy/20 bg-navy/5 text-navy"
                          : "border-amber/40 bg-amber/10 text-amber-dark"
                      }`}>
                        {item.kind === "product" ? "Produk" : "Galeri"}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-500">
                      {usage.get(`${item.kind}:${item.name}`) || 0} item
                    </td>
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-500">{item.sort_order}</td>
                    <td className="px-5 py-3">
                      <span className={`border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        item.is_active ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-slate-100 text-slate-500"
                      }`}>
                        {item.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button type="button" onClick={() => open(item)} className="btn btn-secondary btn-sm">
                          <Pencil size={13} /> Edit
                        </button>
                        <ConfirmButton
                          action={async () => {
                            const result = await deleteCategoryAction(item.id);
                            if (result?.ok) router.refresh();
                            return result;
                          }}
                          successMessage={`Kategori "${item.name}" dihapus.`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <AdminPagination
          page={safePage}
          totalPages={totalPages}
          total={filtered.length}
          perPage={perPage}
          onPage={setPage}
          onPerPage={(value) => { setPerPage(value); setPage(1); }}
        />
      </div>
    </div>
  );
}
