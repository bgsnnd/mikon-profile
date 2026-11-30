"use client";

import { useRouter } from "next/navigation";
import { Check, Mail, Trash2 } from "lucide-react";

import { deleteMessageAction, markMessageReadAction } from "@/app/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import type { ContactMessage } from "@/lib/types";

export function InboxList({ messages }: { messages: ContactMessage[] }) {
  const router = useRouter();

  if (messages.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
        <Mail size={28} className="mx-auto text-slate-300" />
        <p className="mt-4 text-sm font-medium text-slate-500">Belum ada pesan masuk.</p>
        <p className="mt-1 text-xs text-slate-400">Pesan dari formulir kontak website akan muncul di sini.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {messages.map((message) => (
        <div key={message.id} className={`rounded-xl border bg-white p-5 ${message.is_read ? "border-slate-200" : "border-amber/50"}`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-navy">{message.name}</p>
                {!message.is_read && <span className="rounded-full bg-amber px-2 py-0.5 text-[10px] font-bold text-ink">Baru</span>}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {[message.company, message.phone, message.email].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">
                {new Date(message.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
              </span>
              {!message.is_read && (
                <button
                  type="button"
                  onClick={async () => { await markMessageReadAction(message.id); router.refresh(); }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Check size={13} /> Tandai dibaca
                </button>
              )}
              <ConfirmButton action={async () => { await deleteMessageAction(message.id); router.refresh(); }} />
            </div>
          </div>
          <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-7 text-slate-700">{message.message}</p>
        </div>
      ))}
    </div>
  );
}
