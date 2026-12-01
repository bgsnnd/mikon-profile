"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useActionState } from "react";
import { Pencil, Plus, Save, X } from "lucide-react";

import {
  deleteGalleryAction, deleteProductAction, deleteProjectAction,
  saveGalleryAction, saveProductAction, saveProjectAction,
  type ActionState,
} from "@/app/actions";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FormStatus } from "@/components/admin/FormStatus";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Category, GalleryItem, Product, Project } from "@/lib/types";

const initial: ActionState = null;

type Item = (Product | Project | GalleryItem) & { name?: string; title?: string; image: string; id: number; is_active: number; sort_order: number };
type Kind = "products" | "projects" | "gallery";

const config = {
  products: { title: "produk", save: saveProductAction, remove: deleteProductAction },
  projects: { title: "proyek", save: saveProjectAction, remove: deleteProjectAction },
  gallery: { title: "foto", save: saveGalleryAction, remove: deleteGalleryAction },
};

const labelFilter: Record<Kind, string> = {
  products: "Semua kategori",
  projects: "Semua tahun",
  gallery: "Semua kategori",
};

export function CollectionManager({
  kind,
  items,
  categories = [],
}: {
  kind: Kind;
  items: Item[];
  categories?: Category[];
}) {
  const [editing, setEditing] = useState<Item | null>(null);
  const [creating, setCreating] = useState(false);
  const [image, setImage] = useState("");
  const [state, action, pending] = useActionState(config[kind].save, initial);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [extra, setExtra] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const isOpen = editing !== null || creating;

  const extraOptions = useMemo(() => {
    if (kind === "projects") {
      return [...new Set(items.map((item) => String((item as Project).year)))].sort((a, b) => Number(b) - Number(a));
    }
    const masterKind = kind === "products" ? "product" : "gallery";
    const names = [
      ...categories.filter((item) => item.kind === masterKind).map((item) => item.name),
      ...items.map((item) => ("category" in item ? item.category : "")),
    ];
    return [...new Set(names.filter(Boolean))].sort();
  }, [items, kind, categories]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      if (status === "active" && !item.is_active) return false;
      if (status === "inactive" && item.is_active) return false;

      if (extra !== "all") {
        const value = kind === "projects" ? String((item as Project).year) : ("category" in item ? item.category : "");
        if (value !== extra) return false;
      }

      if (!needle) return true;
      const haystack = [
        item.name || item.title || "",
        "description" in item ? item.description : "",
        "scope" in item ? item.scope : "",
        "caption" in item ? item.caption : "",
        "category" in item ? item.category : "",
        "code" in item ? item.code : "",
        "partner" in item ? item.partner : "",
        "location" in item ? item.location : "",
      ].join(" ").toLowerCase();
      return haystack.includes(needle);
    });
  }, [items, query, status, extra, kind]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const shown = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  function open(item?: Item) {
    setEditing(item || null);
    setCreating(!item);
    setImage(item?.image || "");
  }

  function close() {
    setEditing(null);
    setCreating(false);
    setImage("");
  }

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setExtra("all");
    setPage(1);
  }

  const key = editing?.id ?? "";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
          {filtered.length} dari {items.length} entri
        </p>
        <button type="button" onClick={() => open()} className="btn btn-primary">
          <Plus size={15} /> Tambah {config[kind].title}
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3 border border-slate-200 bg-white p-4">
        <div className="min-w-[200px] flex-1">
          <label className="field-label" htmlFor="admin-search">Cari</label>
          <input
            id="admin-search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
            placeholder="Nama, kode, lokasi, atau keterangan..."
            className="field"
          />
        </div>
        <div className="w-full sm:w-40">
          <label className="field-label" htmlFor="admin-status">Status</label>
          <select id="admin-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="field">
            <option value="all">Semua status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </div>
        <div className="w-full sm:w-48">
          <label className="field-label" htmlFor="admin-extra">{kind === "projects" ? "Tahun" : "Kategori"}</label>
          <select id="admin-extra" value={extra} onChange={(event) => { setExtra(event.target.value); setPage(1); }} className="field">
            <option value="all">{labelFilter[kind]}</option>
            {extraOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>
        <button type="button" onClick={resetFilters} className="btn btn-secondary">Reset</button>
      </div>

      {isOpen && (
        <form key={key} action={action} className="border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy">{editing ? "Edit" : "Tambah"} {config[kind].title}</h2>
            <button type="button" onClick={close} aria-label="Tutup" className="btn btn-ghost btn-sm"><X size={17} /></button>
          </div>
          <FormStatus state={state} />
          <input type="hidden" name="id" value={editing?.id || ""} />

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {kind === "products" && (
              <>
                <CategorySelect
                  categoryKind="product"
                  categories={categories}
                  value={(editing as Product)?.category || ""}
                  required
                />
                <Field label="Kode / Seri" name="code" defaultValue={(editing as Product)?.code || ""} />
                <Field label="Nama Produk" name="name" defaultValue={editing?.name || ""} required />
                <div className="sm:col-span-2">
                  <label className="field-label" htmlFor="description">Deskripsi</label>
                  <textarea id="description" name="description" rows={3} defaultValue={(editing as Product)?.description || ""} className="field resize-y" />
                </div>
              </>
            )}
            {kind === "projects" && (
              <>
                <Field label="Nama Proyek" name="name" defaultValue={editing?.name || ""} required />
                <Field label="Lokasi" name="location" defaultValue={(editing as Project)?.location || ""} />
                <Field label="Tahun" name="year" type="number" defaultValue={(editing as Project)?.year || new Date().getFullYear()} />
                <Field label="Lingkup Kerja" name="scope" defaultValue={(editing as Project)?.scope || ""} />
                <div className="sm:col-span-2">
                  <Field label="Mitra / Klien" name="partner" defaultValue={(editing as Project)?.partner || ""} />
                </div>
              </>
            )}
            {kind === "gallery" && (
              <>
                <Field label="Judul Foto" name="title" defaultValue={editing?.title || ""} required />
                <CategorySelect
                  categoryKind="gallery"
                  categories={categories}
                  value={(editing as GalleryItem)?.category || "Dokumentasi"}
                />
                <div className="sm:col-span-2">
                  <Field label="Caption" name="caption" defaultValue={(editing as GalleryItem)?.caption || ""} />
                </div>
              </>
            )}
            <Field label="Urutan" name="sort_order" type="number" defaultValue={editing?.sort_order ?? items.length} />
            <div>
              <label className="field-label" htmlFor="is_active">Status</label>
              <select id="is_active" name="is_active" defaultValue={String(editing?.is_active ?? 1)} className="field">
                <option value="1">Aktif — tampil di website</option>
                <option value="0">Nonaktif — sembunyikan</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <ImageUpload name="image" value={image} onChange={setImage} />
            </div>
          </div>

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
            {items.length === 0 ? "Belum ada entri. Tambahkan yang pertama." : "Tidak ada entri yang cocok dengan filter."}
          </div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Nama</th>
                <th className="hidden px-5 py-3 font-semibold md:table-cell">Detail</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-14 shrink-0 overflow-hidden bg-slate-100">
                        {item.image && <Image src={item.image} alt="" fill className="object-cover" unoptimized />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy">{item.name || item.title}</p>
                        <p className="truncate font-mono text-[11px] text-slate-400">
                          {"category" in item ? item.category : "location" in item ? `${item.location} · ${item.year}` : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden max-w-[280px] truncate px-5 py-3 text-xs text-slate-500 md:table-cell">
                    {"description" in item ? item.description : "scope" in item ? item.scope : item.caption}
                  </td>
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
                        action={async () => { await config[kind].remove(item.id); }}
                        successMessage={`${config[kind].title[0].toUpperCase()}${config[kind].title.slice(1)} dihapus.`}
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

function Field({
  label, name, defaultValue, required, type = "text",
}: {
  label: string; name: string; defaultValue: string | number; required?: boolean; type?: string;
}) {
  return (
    <div>
      <label className="field-label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} required={required} defaultValue={defaultValue} className="field" />
    </div>
  );
}

function CategorySelect({
  categoryKind,
  categories,
  value,
  required,
}: {
  categoryKind: Category["kind"];
  categories: Category[];
  value: string;
  required?: boolean;
}) {
  const names = categories.filter((item) => item.kind === categoryKind).map((item) => item.name);
  // Kategori lama yang belum ada di master tetap bisa diedit.
  if (value && !names.includes(value)) names.unshift(value);

  return (
    <div>
      <label className="field-label" htmlFor="category">Kategori</label>
      <select id="category" name="category" defaultValue={value} required={required} className="field">
        <option value="">Pilih kategori</option>
        {names.map((name) => <option key={name} value={name}>{name}</option>)}
      </select>
    </div>
  );
}
