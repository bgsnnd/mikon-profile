"use client";

import { useState } from "react";
import { Trash2, X } from "lucide-react";

import { useToast } from "@/components/admin/AdminToast";

type DeleteResult = void | null | { ok: boolean; message: string };

export function ConfirmButton({
  action,
  label = "Hapus",
  successMessage,
  variant = "danger",
}: {
  action: () => Promise<DeleteResult> | DeleteResult;
  label?: string;
  successMessage?: string;
  variant?: "danger" | "secondary";
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const { push } = useToast();

  async function confirm() {
    setBusy(true);
    try {
      const result = await action();
      if (result && typeof result === "object" && result.ok === false) {
        push("error", result.message);
        return;
      }
      push("success", successMessage || `${label} berhasil.`);
      setOpen(false);
    } catch (error) {
      push("error", error instanceof Error ? error.message : `Gagal melakukan ${label.toLowerCase()}.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={variant === "danger" ? "btn btn-danger btn-sm" : "btn btn-secondary btn-sm"}
      >
        <Trash2 size={13} /> {label}
      </button>

      {open && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink/60" onClick={() => !busy && setOpen(false)} />
          <div className="relative w-full max-w-md border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wide text-navy">
                Konfirmasi {label}
              </h3>
              <button
                type="button"
                aria-label="Tutup"
                disabled={busy}
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-navy disabled:opacity-50"
              >
                <X size={16} />
              </button>
            </div>
            <div className="px-5 py-6">
              <p className="text-sm leading-6 text-slate-700">
                Yakin ingin {label.toLowerCase()} data ini? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3">
              <button type="button" disabled={busy} onClick={() => setOpen(false)} className="btn btn-secondary btn-sm">
                Batal
              </button>
              <button type="button" disabled={busy} onClick={confirm} className="btn btn-danger btn-sm">
                {busy ? "Memproses..." : `Ya, ${label.toLowerCase()}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
