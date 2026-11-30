"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";

import { changePasswordAction, type ActionState } from "@/app/actions";
import { FormStatus } from "@/components/admin/FormStatus";

const initial: ActionState = null;

export function AccountForm({ admin }: { admin: { name: string; email: string; created_at: string } }) {
  const [state, action, pending] = useActionState(changePasswordAction, initial);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-navy">Profil Administrator</h2>
        <div className="mt-6 space-y-4">
          {[
            ["Nama", admin.name],
            ["Email", admin.email],
            ["Bergabung", new Date(admin.created_at).toLocaleDateString("id-ID", { dateStyle: "long" })],
          ].map(([label, value]) => (
            <div key={label} className="border-b border-slate-100 pb-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
              <p className="mt-1 text-sm font-medium text-navy">{value}</p>
            </div>
          ))}
        </div>
      </div>
      <form action={action} className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-sand text-amber-dark"><KeyRound size={17} /></div>
          <div>
            <h2 className="text-base font-bold text-navy">Ganti Password</h2>
            <p className="text-xs text-slate-500">Minimal 8 karakter.</p>
          </div>
        </div>
        <FormStatus state={state} />
        <div className="mt-6 space-y-4">
          <div>
            <label className="field-label" htmlFor="current">Password Lama</label>
            <input id="current" name="current" type="password" required className="field" autoComplete="current-password" />
          </div>
          <div>
            <label className="field-label" htmlFor="next">Password Baru</label>
            <input id="next" name="next" type="password" required minLength={8} className="field" autoComplete="new-password" />
          </div>
        </div>
        <button type="submit" disabled={pending} className="btn btn-primary mt-6">Simpan Password</button>
      </form>
    </div>
  );
}
