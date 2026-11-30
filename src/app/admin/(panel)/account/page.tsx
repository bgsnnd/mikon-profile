import { AccountForm } from "@/components/admin/AccountForm";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function AccountPage() {
  const user = await requireAdmin();
  const { admin } = await getAdminData();
  return (
    <AdminShell active="account" title="Pengaturan Admin" subtitle="Kelola akun dan keamanan" user={user}>
      <AccountForm admin={admin} />
    </AdminShell>
  );
}
