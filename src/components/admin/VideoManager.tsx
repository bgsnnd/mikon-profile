"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useActionState } from "react";
import { Pencil, Play, Plus, Save, X } from "lucide-react";

import { deleteVideoAction, saveVideoAction, type ActionState } from "@/app/actions";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FormStatus } from "@/components/admin/FormStatus";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Video } from "@/lib/types";
import { youtubeId, youtubeThumbnail } from "@/lib/youtube";

const initial: ActionState = null;

export function VideoManager({ initialVideos }: { initialVideos: Video[] }) {
  const [editing, setEditing] = useState<Video | null>(null);
  const [creating, setCreating] = useState(false);
  const [thumbnail, setThumbnail] = useState("");
  const [state, action, pending] = useActionState(saveVideoAction, initial);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const isOpen = editing !== null || creating;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return initialVideos.filter((item) => {
      if (status === "active" && !item.is_active) return false;
      if (status === "inactive" && item.is_active) return false;
      if (!needle) return true;
      return [item.title, item.description, item.video_url].join(" ").toLowerCase().includes(needle);
    });
  }, [initialVideos, query, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const shown = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  function open(item?: Video) {
    setEditing(item || null);
    setCreating(!item);
    setThumbnail(item?.thumbnail || "");
  }

  function close() {
    setEditing(null);
    setCreating(false);
    setThumbnail("");
  }

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
          {filtered.length} dari {initialVideos.length} video
        </p>
        <button type="button" onClick={() => open()} className="btn btn-primary">
          <Plus size={15} /> Tambah Video
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3 border border-slate-200 bg-white p-4">
        <div className="min-w-[200px] flex-1">
          <label className="field-label" htmlFor="video-search">Cari</label>
          <input
            id="video-search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
            placeholder="Judul, deskripsi, atau tautan..."
            className="field"
          />
        </div>
        <div className="w-full sm:w-40">
          <label className="field-label" htmlFor="video-status">Status</label>
          <select id="video-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="field">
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
            <h2 className="text-base font-bold text-navy">{editing ? "Edit" : "Tambah"} Video</h2>
            <button type="button" onClick={close} aria-label="Tutup" className="btn btn-ghost btn-sm"><X size={17} /></button>
          </div>
          <FormStatus state={state} />
          <input type="hidden" name="id" value={editing?.id || ""} />

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <VideoField label="Judul Video" name="title" defaultValue={editing?.title || ""} required placeholder="Commissioning Batching Plant 60 Ton" />
            <VideoField label="Link YouTube" name="video_url" defaultValue={editing?.video_url || ""} required placeholder="https://www.youtube.com/watch?v=..." />
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="description">Deskripsi Singkat</label>
              <textarea
                id="description"
                name="description"
                rows={2}
                maxLength={500}
                defaultValue={editing?.description || ""}
                placeholder="Keterangan singkat isi video..."
                className="field resize-y"
              />
            </div>
            <VideoField label="Urutan" name="sort_order" type="number" defaultValue={editing?.sort_order ?? initialVideos.length} />
            <div>
              <label className="field-label" htmlFor="is_active">Status</label>
              <select id="is_active" name="is_active" defaultValue={String(editing?.is_active ?? 1)} className="field">
                <option value="1">Aktif — tampil di website</option>
                <option value="0">Nonaktif — sembunyikan</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <ImageUpload name="thumbnail" label="Thumbnail (opsional)" value={thumbnail} onChange={setThumbnail} />
              <p className="mt-2 text-[11px] text-slate-400">
                Kosongkan untuk memakai thumbnail otomatis dari YouTube.
              </p>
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
            {initialVideos.length === 0 ? "Belum ada video. Tambahkan yang pertama." : "Tidak ada video yang cocok dengan filter."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Video</th>
                  <th className="hidden px-5 py-3 font-semibold md:table-cell">Tautan</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((item) => {
                  const id = youtubeId(item.video_url);
                  const thumb = item.thumbnail || (id ? youtubeThumbnail(id) : "");
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-20 shrink-0 overflow-hidden bg-slate-900">
                            {thumb && <Image src={thumb} alt="" fill className="object-cover" unoptimized />}
                            <span className="absolute inset-0 grid place-items-center bg-black/25">
                              <Play size={14} className="text-white" fill="currentColor" />
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-navy">{item.title}</p>
                            <p className="truncate font-mono text-[11px] text-slate-400">{item.description || "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden max-w-[260px] truncate px-5 py-3 font-mono text-[11px] text-slate-500 md:table-cell">
                        {item.video_url}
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
                            action={async () => { await deleteVideoAction(item.id); }}
                            successMessage="Video dihapus."
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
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

function VideoField({
  label, name, defaultValue, required, type = "text", placeholder,
}: {
  label: string; name: string; defaultValue: string | number; required?: boolean; type?: string; placeholder?: string;
}) {
  return (
    <div>
      <label className="field-label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} required={required} defaultValue={defaultValue} placeholder={placeholder} className="field" />
    </div>
  );
}
