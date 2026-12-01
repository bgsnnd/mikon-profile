"use client";

import { useActionState, useState } from "react";
import { Save } from "lucide-react";

import { saveCompanyAction, saveSettingsAction, type ActionState } from "@/app/actions";
import { FormStatus } from "@/components/admin/FormStatus";
import { ImageUpload } from "@/components/admin/ImageUpload";
import type { Company, SettingMap } from "@/lib/types";

const initial: ActionState = null;

export function CompanyForm({ company, settings }: { company: Company; settings: SettingMap }) {
  const [state, action, pending] = useActionState(saveCompanyAction, initial);
  const [settingsState, settingsAction, settingsPending] = useActionState(saveSettingsAction, initial);
  const [logo, setLogo] = useState(company.logo);
  const [hero, setHero] = useState(company.hero_image);

  return (
    <div className="space-y-6">
      <form action={action} className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-navy">Identitas Perusahaan</h2>
            <p className="mt-1 text-xs text-slate-500">Data ini tampil di halaman Tentang, Kontak, dan Footer.</p>
          </div>
          <button type="submit" disabled={pending} className="btn btn-primary"><Save size={15} /> {pending ? "Menyimpan..." : "Simpan"}</button>
        </div>
        <FormStatus state={state} />

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="name">Nama Perusahaan</label>
            <input id="name" name="name" required defaultValue={company.name} className="field" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="tagline">Tagline</label>
            <input id="tagline" name="tagline" defaultValue={company.tagline} className="field" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="about">Tentang Perusahaan</label>
            <textarea id="about" name="about" required rows={5} defaultValue={company.about} className="field resize-y" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="address">Alamat</label>
            <textarea id="address" name="address" rows={2} defaultValue={company.address} className="field resize-y" />
          </div>
          <div>
            <label className="field-label" htmlFor="phone1">Telepon 1</label>
            <input id="phone1" name="phone1" defaultValue={company.phone1} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="phone2">Telepon 2</label>
            <input id="phone2" name="phone2" defaultValue={company.phone2} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" defaultValue={company.email} className="field" />
          </div>
          <div>
            <label className="field-label" htmlFor="business_field">Bidang Usaha</label>
            <input id="business_field" name="business_field" defaultValue={company.business_field} className="field" />
          </div>
          <div><label className="field-label" htmlFor="npwp">NPWP</label><input id="npwp" name="npwp" defaultValue={company.npwp} className="field" /></div>
          <div><label className="field-label" htmlFor="nib">Nomor Induk Berusaha</label><input id="nib" name="nib" defaultValue={company.nib} className="field" /></div>
          <div><label className="field-label" htmlFor="notary">Akte Notaris</label><input id="notary" name="notary" defaultValue={company.notary} className="field" /></div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="vision">Visi</label>
            <textarea id="vision" name="vision" rows={3} defaultValue={company.vision} className="field resize-y" />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="mission">Misi <span className="font-normal text-slate-400">(satu per baris)</span></label>
            <textarea id="mission" name="mission" rows={6} defaultValue={(Array.isArray(company.mission) ? company.mission : []).join("\n")} className="field resize-y" />
          </div>
          <div className="sm:col-span-2 grid gap-5 sm:grid-cols-2">
            <ImageUpload name="logo" label="Logo Perusahaan" value={logo} onChange={setLogo} />
            <ImageUpload name="hero_image" label="Foto Hero Default (Cadangan)" value={hero} onChange={setHero} />
          </div>
        </div>
      </form>

      <form action={settingsAction} className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-navy">Angka & Kontak Cepat</h2>
            <p className="mt-1 text-xs text-slate-500">Digunakan di hero, footer, dan tombol WhatsApp.</p>
          </div>
          <button type="submit" disabled={settingsPending} className="btn btn-primary"><Save size={15} /> {settingsPending ? "Menyimpan..." : "Simpan"}</button>
        </div>
        <FormStatus state={settingsState} />
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["stats_projects", "Jumlah Proyek"],
            ["stats_years", "Tahun Pengalaman"],
            ["stats_cities", "Jumlah Kota"],
            ["stats_team", "Jumlah Tim"],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="field-label" htmlFor={key}>{label}</label>
              <input id={key} name={key} defaultValue={settings[key] || ""} className="field" />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="whatsapp_number">Nomor WhatsApp <span className="font-normal text-slate-400">(format: 628...)</span></label>
            <input id="whatsapp_number" name="whatsapp_number" defaultValue={settings.whatsapp_number || ""} className="field" />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label className="field-label" htmlFor="footer_note">Catatan Footer</label>
            <input id="footer_note" name="footer_note" defaultValue={settings.footer_note || ""} className="field" />
          </div>
        </div>
      </form>
    </div>
  );
}
