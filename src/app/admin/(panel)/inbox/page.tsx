import { AdminShell } from "@/components/admin/AdminShell";
import { InboxList } from "@/components/admin/InboxList";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function InboxPage() {
  const user = await requireAdmin();
  const { messages } = await getAdminData();
  return (
    <AdminShell active="inbox" title="Pesan Masuk" subtitle={`${messages.filter((m) => !m.is_read).length} pesan belum dibaca`} user={user}>
      <InboxList messages={messages} />
    </AdminShell>
  );
}
