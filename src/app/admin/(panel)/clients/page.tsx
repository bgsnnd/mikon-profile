import { AdminShell } from "@/components/admin/AdminShell";
import { ClientManager } from "@/components/admin/ClientManager";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function ClientsPage() {
  const user = await requireAdmin();
  const { clients } = await getAdminData();

  return (
    <AdminShell
      active="clients"
      title="Mitra & Klien"
      subtitle="Kelola logo klien dan instansi yang bekerja sama dengan MIKON"
      user={user}
    >
      <ClientManager initialClients={clients} />
    </AdminShell>
  );
}
