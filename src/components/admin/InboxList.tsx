"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, Mail, Search } from "lucide-react";

import { deleteMessageAction, markMessageReadAction } from "@/app/actions";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useToast } from "@/components/admin/AdminToast";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import type { ContactMessage } from "@/lib/types";

// Waktu acuan untuk filter periode; dihitung sekali saat modul dimuat.
const CLIENT_NOW = Date.now();

export function InboxList({ messages }: { messages: ContactMessage[] }) {
  const router = useRouter();
  const { push } = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [period, setPeriod] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const days = period === "all" ? 0 : Number(period);
    const cutoff = days ? CLIENT_NOW - days * 24 * 60 * 60 * 1000 : 0;

    return messages.filter((message) => {
      if (status === "unread" && message.is_read) return false;
      if (status === "read" && !message.is_read) return false;
      if (cutoff && new Date(message.created_at).getTime() < cutoff) return false;
      if (!needle) return true;
      return [message.name, message.company, message.phone, message.email, message.message]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [messages, query, status, period]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const shown = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setPeriod("all");
    setPage(1);
  }

  async function markRead(message: ContactMessage) {
    try {
      await markMessageReadAction(message.id);
      push("success", `Pesan dari ${message.name} ditandai dibaca.`);
      router.refresh();
    } catch (error) {
      push("error", error instanceof Error ? error.message : "Gagal menandai pesan.");
    }
  }

  if (messages.length === 0) {
    return (
      <div className="border border-slate-200 bg-white p-12 text-center">
        <Mail size={28} className="mx-auto text-slate-300" />
        <p className="mt-4 text-sm font-medium text-slate-500">Belum ada pesan masuk.</p>
        <p className="mt-1 text-xs text-slate-400">Pesan dari formulir kontak website akan muncul di sini.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
        {filtered.length} dari {messages.length} pesan
      </p>

      <div className="flex flex-wrap items-end gap-3 border border-slate-200 bg-white p-4">
        <div className="min-w-[220px] flex-1">
          <label className="field-label" htmlFor="inbox-search">Cari pesan</label>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="inbox-search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setPage(1); }}
              placeholder="Nama, email, perusahaan, atau isi pesan..."
              className="field !pl-9"
            />
          </div>
        </div>
        <div className="w-full sm:w-40">
          <label className="field-label" htmlFor="inbox-status">Status</label>
          <select id="inbox-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="field">
            <option value="all">Semua status</option>
            <option value="unread">Belum dibaca</option>
            <option value="read">Sudah dibaca</option>
          </select>
        </div>
        <div className="w-full sm:w-40">
          <label className="field-label" htmlFor="inbox-period">Periode</label>
          <select id="inbox-period" value={period} onChange={(event) => { setPeriod(event.target.value); setPage(1); }} className="field">
            <option value="all">Semua waktu</option>
            <option value="7">7 hari terakhir</option>
            <option value="30">30 hari terakhir</option>
            <option value="90">90 hari terakhir</option>
          </select>
        </div>
        <button type="button" onClick={resetFilters} className="btn btn-secondary">Reset</button>
      </div>

      {shown.length === 0 ? (
        <div className="border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
          Tidak ada pesan yang cocok dengan filter.
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((message) => (
            <div key={message.id} className={`border bg-white p-5 ${message.is_read ? "border-slate-200" : "border-amber/50"}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-navy">{message.name}</p>
                    {!message.is_read && <span className="bg-amber px-2 py-0.5 text-[10px] font-bold text-ink">Baru</span>}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {[message.company, message.phone, message.email].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    {new Date(message.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                  {!message.is_read && (
                    <button type="button" onClick={() => void markRead(message)} className="btn btn-secondary btn-sm">
                      <Check size={13} /> Tandai dibaca
                    </button>
                  )}
                  <ConfirmButton
                    action={async () => { await deleteMessageAction(message.id); router.refresh(); }}
                    label="Hapus"
                    successMessage={`Pesan dari ${message.name} dihapus.`}
                  />
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap bg-slate-50 p-4 text-sm leading-7 text-slate-700">{message.message}</p>
            </div>
          ))}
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
  );
}
