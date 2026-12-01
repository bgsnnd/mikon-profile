import { AdminShell } from "@/components/admin/AdminShell";
import { ClientManager } from "@/components/admin/ClientManager";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import type { Client } from "@/lib/types";

export default async function ClientsPage() {
  const user = await requireAdmin();
  const clients = await query<Client[]>("SELECT * FROM clients ORDER BY sort_order");

  return (
    <AdminShell active="clients" title="Mitra & Klien" subtitle="Kelola daftar logo klien yang bekerja sama dengan MIKON" user={user}>
      <ClientManager initialClients={clients} />
    </AdminShell>
  );
}