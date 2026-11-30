"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { Pencil, Plus, Save, X } from "lucide-react";

import {
  deleteGalleryAction, deleteProductAction, deleteProjectAction,
  saveGalleryAction, saveProductAction, saveProjectAction,
  type ActionState,
} from "@/app/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FormStatus } from "@/components/admin/FormStatus";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { GalleryItem, Product, Project } from "@/lib/types";

const initial: ActionState = null;

type Item = (Product | Project | GalleryItem) & { name?: string; title?: string; image: string; id: number; is_active: number; sort_order: number };
type Kind = "products" | "projects" | "gallery";

const config = {
  products: { title: "produk", save: saveProductAction, remove: deleteProductAction },
  projects: { title: "proyek", save: saveProjectAction, remove: deleteProjectAction },
  gallery: { title: "foto", save: saveGalleryAction, remove: deleteGalleryAction },
};

export function CollectionManager({ kind, items }: { kind: Kind; items: Item[] }) {
  const [editing, setEditing] = useState<Item | null>(null);
  const [creating, setCreating] = useState(false);
  const [image, setImage] = useState("");
  const [state, action, pending] = useActionState(config[kind].save, initial);
  const isOpen = editing !== null || creating;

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

  const key = editing?.id ?? "";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-slate-500">{items.length} entri tersimpan</p>
        <button type="button" onClick={() => open()} className="btn-primary"><Plus size={15} /> Tambah {config[kind].title}</button>
      </div>

      {isOpen && (
        <form key={key} action={action} className="rounded-xl border border-amber/40 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy">{editing ? "Edit" : "Tambah"} {config[kind].title}</h2>
            <button type="button" onClick={close} aria-label="Tutup" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"><X size={17} /></button>
          </div>
          <FormStatus state={state} />
          <input type="hidden" name="id" value={editing?.id || ""} />

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {kind === "products" && (
              <>
                <Field label="Kategori" name="category" defaultValue={(editing as Product)?.category || ""} required />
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
                <Field label="Kategori" name="category" defaultValue={(editing as GalleryItem)?.category || "Dokumentasi"} />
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

          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={close} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Batal</button>
            <button type="submit" disabled={pending} className="btn-primary"><Save size={15} /> {pending ? "Menyimpan..." : "Simpan"}</button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {items.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">Belum ada entri. Tambahkan yang pertama.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Nama</th>
                <th className="hidden px-5 py-3 font-semibold md:table-cell">Detail</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md bg-slate-100">
                        {item.image && <Image src={item.image} alt="" fill className="object-cover" unoptimized />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy">{item.name || item.title}</p>
                        <p className="truncate text-[11px] text-slate-400">
                          {"category" in item ? item.category : "location" in item ? `${item.location} · ${item.year}` : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden max-w-[280px] truncate px-5 py-3 text-xs text-slate-500 md:table-cell">
                    {"description" in item ? item.description : "scope" in item ? item.scope : item.caption}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${item.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {item.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" onClick={() => open(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                        <Pencil size={13} /> Edit
                      </button>
                      <ConfirmButton label="Hapus" action={async () => { await config[kind].remove(item.id); }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
