"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { useActionState } from "react";
import { FileVideo, Link2, Loader2, Pencil, Play, Plus, Save, Upload, X } from "lucide-react";

import { deleteVideoAction, saveVideoAction, type ActionState } from "@/app/actions";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FormStatus } from "@/components/admin/FormStatus";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { useToast } from "@/components/admin/AdminToast";
import type { Video, VideoSource } from "@/lib/types";
import { youtubeId, youtubeThumbnail } from "@/lib/youtube";

const initial: ActionState = null;
const MAX_VIDEO_MB = 60;

function isFileVideo(item: Video): boolean {
  return item.source === "file" || item.video_url.startsWith("/uploads/");
}

type FFmpegInstance = {
  on(event: string, cb: (payload: { message?: string }) => void): void;
  load(opts: { coreURL: string; wasmURL: string }): Promise<void>;
  writeFile(name: string, data: Uint8Array): Promise<void>;
  exec(args: string[]): Promise<void>;
  readFile(name: string): Promise<Uint8Array | string>;
  terminate?: () => Promise<void>;
};

type FFmpegModule = {
  FFmpeg: new () => FFmpegInstance;
};

type UtilModule = {
  fetchFile: (file: File) => Promise<Uint8Array>;
};

// Dynamic import lewat URL (bukan bundel) — dimuat saat dibutuhkan saja.
const remoteImport = new Function("url", "return import(url)") as (url: string) => Promise<unknown>;

async function compressVideoFile(file: File, onProgress: (msg: string) => void): Promise<File> {
  // Kompresi client-side via ffmpeg.wasm (dimuat dari CDN saat dibutuhkan).
  // Jika gagal (browser tidak mendukung / CDN lambat), kembalikan file asli.
  try {
    onProgress("Memuat kompresor video...");
    const ffmpegMod = (await remoteImport("https://unpkg.com/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js")) as FFmpegModule;
    const utilMod = (await remoteImport("https://unpkg.com/@ffmpeg/util@0.12.1/dist/esm/index.js")) as UtilModule;
    const FFmpeg = ffmpegMod.FFmpeg;
    const fetchFile = utilMod.fetchFile;
    if (!FFmpeg || !fetchFile) return file;

    const ffmpeg = new FFmpeg();
    ffmpeg.on("log", ({ message }: { message?: string }) => {
      if (message?.includes("time=")) onProgress("Mengompres video...");
    });

    const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";
    await ffmpeg.load({
      coreURL: `${baseURL}/ffmpeg-core.js`,
      wasmURL: `${baseURL}/ffmpeg-core.wasm`,
    });

    const inputName = "input" + (file.name.match(/\.[^.]+$/)?.[0] || ".mp4");
    const outputName = "output.mp4";
    await ffmpeg.writeFile(inputName, await fetchFile(file));
    onProgress("Mengompres video...");
    await ffmpeg.exec([
      "-i", inputName,
      "-vf", "scale='min(1280,iw)':-2",
      "-c:v", "libx264",
      "-preset", "veryfast",
      "-crf", "30",
      "-c:a", "aac",
      "-b:a", "96k",
      "-movflags", "+faststart",
      "-y", outputName,
    ]);

    const data = await ffmpeg.readFile(outputName);
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "video/mp4" });
    const compressed = new File([blob], file.name.replace(/\.[^.]+$/, ".mp4"), { type: "video/mp4" });
    await ffmpeg.terminate?.();

    // Pakai hasil kompresi hanya jika memang lebih kecil.
    if (compressed.size > 0 && compressed.size < file.size) {
      onProgress("Kompresi selesai.");
      return compressed;
    }
    return file;
  } catch {
    onProgress("");
    return file;
  }
}

export function VideoManager({ initialVideos }: { initialVideos: Video[] }) {
  const [editing, setEditing] = useState<Video | null>(null);
  const [creating, setCreating] = useState(false);
  const [thumbnail, setThumbnail] = useState("");
  const [source, setSource] = useState<VideoSource>("youtube");
  const [videoUrl, setVideoUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { push } = useToast();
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
    const s: VideoSource = item ? (isFileVideo(item) ? "file" : "youtube") : "youtube";
    setSource(s);
    setVideoUrl(item?.video_url || "");
    setThumbnail(item?.thumbnail || "");
    setUploadMsg("");
  }

  function close() {
    setEditing(null);
    setCreating(false);
    setThumbnail("");
    setVideoUrl("");
    setSource("youtube");
    setUploadMsg("");
  }

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setPage(1);
  }

  async function handleVideoFile(file: File) {
    setUploading(true);
    setUploadMsg("");
    try {
      if (file.size > 200 * 1024 * 1024) {
        throw new Error("File terlalu besar. Batas maksimal 200 MB sebelum kompresi.");
      }
      const compressed = await compressVideoFile(file, setUploadMsg);
      if (compressed.size > MAX_VIDEO_MB * 1024 * 1024) {
        throw new Error(`Ukuran video setelah kompresi masih ${(compressed.size / 1024 / 1024).toFixed(1)} MB. Batas upload ${MAX_VIDEO_MB} MB.`);
      }
      setUploadMsg("Mengunggah video...");
      const body = new FormData();
      body.set("file", compressed);
      const response = await fetch("/api/upload-video", { method: "POST", body });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Upload video gagal.");
      setVideoUrl(result.url);
      setUploadMsg(`Siap. ${(compressed.size / 1024 / 1024).toFixed(1)} MB`);
      push("success", "Video berhasil diunggah.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload video gagal.";
      setUploadMsg("");
      push("error", message);
    } finally {
      setUploading(false);
    }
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
          <input type="hidden" name="source" value={source} />
          <input type="hidden" name="video_url" value={videoUrl} />

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="title">Judul Video</label>
              <input id="title" name="title" required maxLength={255} defaultValue={editing?.title || ""} placeholder="Commissioning Batching Plant 60 Ton" className="field" />
            </div>

            <div className="sm:col-span-2">
              <span className="field-label">Sumber Video</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSource("youtube");
                    if (videoUrl.startsWith("/uploads/")) { setVideoUrl(""); setUploadMsg(""); }
                  }}
                  className={`btn btn-sm ${source === "youtube" ? "btn-primary" : "btn-secondary"}`}
                >
                  <Link2 size={14} /> Link YouTube
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSource("file");
                    if (videoUrl && !videoUrl.startsWith("/uploads/")) setVideoUrl("");
                  }}
                  className={`btn btn-sm ${source === "file" ? "btn-primary" : "btn-secondary"}`}
                >
                  <FileVideo size={14} /> Upload File
                </button>
              </div>
            </div>

            {source === "youtube" ? (
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="youtube_url">Link YouTube</label>
                <input
                  id="youtube_url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="field"
                />
                <p className="mt-1 text-[11px] text-slate-400">Mendukung youtube.com/watch, youtu.be, shorts, dan live.</p>
              </div>
            ) : (
              <div className="sm:col-span-2">
                <span className="field-label">File Video</span>
                {videoUrl ? (
                  <div className="flex items-center gap-3 border border-slate-200 bg-slate-50 p-3">
                    <video src={videoUrl} className="h-20 w-36 bg-black object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-[11px] text-slate-600">{videoUrl}</p>
                      <p className="mt-1 text-[11px] text-emerald-700">Video siap disimpan.</p>
                    </div>
                    <button type="button" onClick={() => { setVideoUrl(""); setUploadMsg(""); }} className="btn btn-secondary btn-sm">
                      Ganti
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex w-full max-w-md flex-col items-center justify-center gap-2 border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-slate-500 transition hover:border-amber hover:bg-amber/5 disabled:opacity-60"
                  >
                    {uploading ? <Loader2 size={24} className="animate-spin" /> : <Upload size={24} />}
                    <span className="text-xs font-semibold">{uploading ? (uploadMsg || "Memproses...") : "Klik untuk upload video"}</span>
                    <span className="text-[11px] text-slate-400">MP4/WEBM/MOV · maks {MAX_VIDEO_MB} MB · dikompres di browser</span>
                  </button>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleVideoFile(file);
                    e.target.value = "";
                  }}
                />
                {uploadMsg && !videoUrl && <p className="mt-2 text-[11px] text-slate-500">{uploadMsg}</p>}
              </div>
            )}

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
            <div>
              <label className="field-label" htmlFor="sort_order">Urutan</label>
              <input id="sort_order" name="sort_order" type="number" defaultValue={editing?.sort_order ?? initialVideos.length} className="field" />
            </div>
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
                Untuk YouTube, kosongkan agar pakai thumbnail otomatis. Untuk file upload, disarankan isi thumbnail agar tampilan rapi.
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-5">
            <button type="button" onClick={close} className="btn btn-secondary">Batal</button>
            <button type="submit" disabled={pending || uploading} className="btn btn-primary">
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
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Video</th>
                  <th className="hidden px-5 py-3 font-semibold md:table-cell">Sumber</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((item) => {
                  const file = isFileVideo(item);
                  const id = !file ? youtubeId(item.video_url) : null;
                  const thumb = item.thumbnail || (id ? youtubeThumbnail(id) : "");
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-20 shrink-0 overflow-hidden bg-slate-900">
                            {thumb ? <Image src={thumb} alt="" fill className="object-cover" unoptimized /> : null}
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
                      <td className="hidden max-w-[260px] px-5 py-3 md:table-cell">
                        <span className={`inline-flex border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${file ? "border-slate-300 bg-slate-100 text-slate-600" : "border-red-200 bg-red-50 text-red-700"}`}>
                          {file ? "Upload" : "YouTube"}
                        </span>
                        <p className="mt-1 truncate font-mono text-[11px] text-slate-400">{item.video_url}</p>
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
