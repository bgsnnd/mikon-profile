"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";

import { loginAction, type ActionState } from "@/app/actions";
import { FormStatus } from "@/components/admin/FormStatus";

const initial: ActionState = null;

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initial);

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-navy p-12 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(224,162,39,0.2),transparent_45%)]" />
        <Image src="/mikon-logo.png" alt="Logo MIKON" width={170} height={52} className="relative h-12 w-auto object-contain" unoptimized />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber">Portal Internal</p>
          <h1 className="mt-4 max-w-md text-4xl font-semibold leading-tight tracking-tight">
            Kelola company profile dari satu tempat.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
            Perbarui profil, produk, proyek, galeri dokumentasi, dan pesan masuk — perubahan langsung
            tampil di website publik.
          </p>
        </div>
        <p className="relative text-xs text-slate-500">© {new Date().getFullYear()} CV. Srity Mitra Konstruksi</p>
      </div>

      <div className="flex items-center justify-center bg-sand px-6 py-12">
        <div className="w-full max-w-[400px]">
          <div className="mb-9 lg:hidden">
            <Image src="/mikon-logo.png" alt="Logo MIKON" width={150} height={46} className="h-10 w-auto object-contain" unoptimized />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-navy">Masuk ke Admin</h2>
          <p className="mt-2 text-sm text-slate-500">Gunakan kredensial administrator Anda.</p>

          <form action={action} className="mt-8 space-y-5">
            <div>
              <label className="field-label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="email" name="email" type="email" required autoComplete="username" className="field !pl-10" placeholder="admin@mikon.co.id" />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="password">Password</label>
              <div className="relative">
                <LockKeyhole size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="password" name="password" type="password" required autoComplete="current-password" className="field !pl-10" placeholder="••••••••" />
              </div>
            </div>
            <FormStatus state={state} />
            <button type="submit" disabled={pending} className="btn btn-primary w-full py-3.5">
              {pending ? "Memeriksa..." : "Masuk"} <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-8 border-t border-slate-200 pt-6">
            <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-navy">← Kembali ke website</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
