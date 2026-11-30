import { AdminShell } from "@/components/admin/AdminShell";
import { WorkAreaManager } from "@/components/admin/WorkAreaManager";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function WorkAreasAdminPage() {
  const user = await requireAdmin();
  const { workAreas } = await getAdminData();
  return (
    <AdminShell active="workAreas" title="Wilayah Kerja" subtitle="Kelola titik lokasi pada peta operasional" user={user}>
      <WorkAreaManager areas={workAreas} />
    </AdminShell>
  );
}
