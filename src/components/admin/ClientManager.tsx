"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useActionState } from "react";
import { Pencil, Plus, Save, X } from "lucide-react";

import { deleteClientAction, saveClientAction, type ActionState } from "@/app/actions";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { FormStatus } from "@/components/admin/FormStatus";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Client } from "@/lib/types";

const initial: ActionState = null;

export function ClientManager({ initialClients }: { initialClients: Client[] }) {
  const [editing, setEditing] = useState<Client | null>(null);
  const [creating, setCreating] = useState(false);
  const [logo, setLogo] = useState("");
  const [state, action, pending] = useActionState(saveClientAction, initial);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(12);

  const isOpen = editing !== null || creating;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return initialClients.filter((item) => {
      if (status === "active" && !item.is_active) return false;
      if (status === "inactive" && item.is_active) return false;
      if (!needle) return true;
      return item.name.toLowerCase().includes(needle);
    });
  }, [initialClients, query, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, totalPages);
  const shown = filtered.slice((safePage - 1) * perPage, safePage * perPage);

  function open(item?: Client) {
    setEditing(item || null);
    setCreating(!item);
    setLogo(item?.logo || "");
  }

  function close() {
    setEditing(null);
    setCreating(false);
    setLogo("");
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
          {filtered.length} dari {initialClients.length} klien
        </p>
        <button type="button" onClick={() => open()} className="btn btn-primary">
          <Plus size={15} /> Tambah Klien
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3 border border-slate-200 bg-white p-4">
        <div className="min-w-[200px] flex-1">
          <label className="field-label" htmlFor="client-search">Cari</label>
          <input
            id="client-search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
            placeholder="Nama klien atau instansi..."
            className="field"
          />
        </div>
        <div className="w-full sm:w-40">
          <label className="field-label" htmlFor="client-status">Status</label>
          <select id="client-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="field">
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
            <h2 className="text-base font-bold text-navy">{editing ? "Edit" : "Tambah"} Klien</h2>
            <button type="button" onClick={close} aria-label="Tutup" className="btn btn-ghost btn-sm"><X size={17} /></button>
          </div>
          <FormStatus state={state} />
          <input type="hidden" name="id" value={editing?.id || ""} />

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="client-name">Nama Klien / Instansi</label>
              <input
                id="client-name"
                name="name"
                required
                maxLength={255}
                defaultValue={editing?.name || ""}
                placeholder="PT Wijaya Karya (Persero) Tbk"
                className="field"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="client-sort">Urutan</label>
              <input
                id="client-sort"
                name="sort_order"
                type="number"
                defaultValue={editing?.sort_order ?? initialClients.length}
                className="field"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="client-active">Status</label>
              <select id="client-active" name="is_active" defaultValue={String(editing?.is_active ?? 1)} className="field">
                <option value="1">Aktif — tampil di website</option>
                <option value="0">Nonaktif — sembunyikan</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <ImageUpload name="logo" label="Logo Klien" value={logo} onChange={setLogo} />
              <p className="mt-2 text-[11px] text-slate-400">
                Gunakan logo dengan latar transparan/putih. Tampil abu-abu di website dan berwarna saat disorot.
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
            {initialClients.length === 0 ? "Belum ada klien. Tambahkan yang pertama." : "Tidak ada klien yang cocok dengan filter."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Logo</th>
                  <th className="px-5 py-3 font-semibold">Nama Klien</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3">
                      <div className="relative h-11 w-24 overflow-hidden border border-slate-200 bg-slate-50">
                        {item.logo ? (
                          <Image src={item.logo} alt={item.name} fill className="object-contain p-1" unoptimized />
                        ) : (
                          <span className="grid h-full place-items-center text-[10px] text-slate-400">no logo</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <p className="truncate font-semibold text-navy">{item.name}</p>
                      <p className="font-mono text-[11px] text-slate-400">Urutan {item.sort_order}</p>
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
                          action={async () => { await deleteClientAction(item.id); }}
                          successMessage="Klien dihapus."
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
