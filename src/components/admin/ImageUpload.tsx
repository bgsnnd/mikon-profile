"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

import { useToast } from "@/components/admin/AdminToast";

export function ImageUpload({
  name,
  value,
  onChange,
  label = "Gambar",
}: {
  name: string;
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const { push } = useToast();

  async function upload(file: File) {
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Upload gagal.");
      onChange(result.url);
      push("success", "Gambar berhasil diunggah. Jangan lupa simpan perubahan.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Upload gagal.";
      setError(message);
      push("error", message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className="field-label">{label}</label>
      <input type="hidden" name={name} value={value} />
      {value ? (
        <div className="group relative aspect-video w-full max-w-sm overflow-hidden border border-slate-200 bg-slate-100">
          <Image src={value} alt="Preview" fill className="object-cover" unoptimized />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-slate-700 shadow hover:bg-white"
            aria-label="Hapus gambar"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex aspect-video w-full max-w-sm flex-col items-center justify-center gap-2 border border-dashed border-slate-300 bg-slate-50 text-slate-500 transition hover:border-amber hover:bg-amber/5"
        >
          {uploading ? <Loader2 size={24} className="animate-spin" /> : <ImagePlus size={24} />}
          <span className="text-xs font-semibold">{uploading ? "Mengunggah..." : "Klik untuk upload gambar"}</span>
          <span className="text-[11px] text-slate-400">JPG, PNG, WEBP · maks. 10 MB · auto-compress WebP</span>
        </button>
      )}
      {value && (
        <button type="button" onClick={() => inputRef.current?.click()} className="mt-2 text-xs font-semibold text-amber-dark hover:underline">
          Ganti gambar
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = "";
        }}
      />
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      <p className="mt-2 text-[11px] text-slate-400">Atau isi URL gambar manual di bawah.</p>
      <input className="field mt-1" value={value} onChange={(event) => onChange(event.target.value)} placeholder="/uploads/2026-11/contoh.jpg" />
    </div>
  );
}
