"use client";

import { Trash2 } from "lucide-react";

export function ConfirmButton({ action, label = "Hapus" }: { action: () => Promise<void> | void; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        if (window.confirm(`Yakin ingin ${label.toLowerCase()}? Tindakan ini tidak bisa dibatalkan.`)) void action();
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
    >
      <Trash2 size={14} /> {label}
    </button>
  );
}
