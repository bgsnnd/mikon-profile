import { AdminShell } from "@/components/admin/AdminShell";
import { CollectionManager } from "@/components/admin/CollectionManager";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function ProjectsAdminPage() {
  const user = await requireAdmin();
  const { projects } = await getAdminData();
  return (
    <AdminShell active="projects" title="Proyek" subtitle="Catat pengalaman kerja dan mitra proyek" user={user}>
      <CollectionManager kind="projects" items={projects} />
    </AdminShell>
  );
}
