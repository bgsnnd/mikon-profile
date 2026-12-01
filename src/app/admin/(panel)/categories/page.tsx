import { AdminShell } from "@/components/admin/AdminShell";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function CategoriesAdminPage() {
  const user = await requireAdmin();
  const { categories, products, gallery } = await getAdminData();

  return (
    <AdminShell active="categories" title="Kategori" subtitle="Kelola daftar kategori produk dan galeri" user={user}>
      <CategoryManager categories={categories} products={products} gallery={gallery} />
    </AdminShell>
  );
}
