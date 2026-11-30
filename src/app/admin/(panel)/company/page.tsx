import { AdminShell } from "@/components/admin/AdminShell";
import { CompanyForm } from "@/components/admin/CompanyForm";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function CompanyPage() {
  const user = await requireAdmin();
  const { company, settings } = await getAdminData();
  return (
    <AdminShell active="company" title="Profil Perusahaan" subtitle="Kelola identitas, visi misi, dan data kontak" user={user}>
      <CompanyForm company={company} settings={settings} />
    </AdminShell>
  );
}
