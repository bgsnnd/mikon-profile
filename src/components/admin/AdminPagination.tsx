"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export function AdminPagination({
  page,
  totalPages,
  total,
  perPage,
  onPage,
  onPerPage,
}: {
  page: number;
  totalPages: number;
  total: number;
  perPage: number;
  onPage: (page: number) => void;
  onPerPage: (perPage: number) => void;
}) {
  const from = total === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);

  const pages: number[] = [];
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
          Menampilkan <span className="font-bold text-navy">{from}–{to}</span> dari {total} entri
        </p>
        <label className="hidden items-center gap-1.5 font-mono text-[11px] uppercase text-slate-500 sm:flex">
          / halaman
          <select
            value={perPage}
            onChange={(event) => onPerPage(Number(event.target.value))}
            className="border border-slate-300 bg-white px-1.5 py-1 text-[11px] text-navy outline-none"
          >
            {[5, 10, 20, 50].map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>

      <nav className="flex items-center gap-1" aria-label="Navigasi halaman">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="btn btn-secondary btn-sm px-2"
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft size={14} />
        </button>
        {start > 1 && <span className="px-1 font-mono text-xs text-slate-400">…</span>}
        {pages.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onPage(item)}
            className={`min-w-[30px] border px-2 py-1.5 font-mono text-[11px] font-bold transition ${
              item === page
                ? "border-navy bg-navy text-white"
                : "border-slate-300 bg-white text-slate-600 hover:border-navy hover:text-navy"
            }`}
          >
            {item}
          </button>
        ))}
        {end < totalPages && <span className="px-1 font-mono text-xs text-slate-400">…</span>}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}
          className="btn btn-secondary btn-sm px-2"
          aria-label="Halaman berikutnya"
        >
          <ChevronRight size={14} />
        </button>
      </nav>
    </div>
  );
}
