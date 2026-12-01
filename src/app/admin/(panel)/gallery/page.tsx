import { AdminShell } from "@/components/admin/AdminShell";
import { CollectionManager } from "@/components/admin/CollectionManager";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function GalleryAdminPage() {
  const user = await requireAdmin();
  const { gallery, categories } = await getAdminData();
  return (
    <AdminShell active="gallery" title="Galeri Dokumentasi" subtitle="Upload foto kegiatan, fabrikasi, dan instalasi" user={user}>
      <CollectionManager kind="gallery" items={gallery} categories={categories} />
    </AdminShell>
  );
}
