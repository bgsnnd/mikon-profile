import { AdminShell } from "@/components/admin/AdminShell";
import { CollectionManager } from "@/components/admin/CollectionManager";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function ProductsAdminPage() {
  const user = await requireAdmin();
  const { products, categories } = await getAdminData();
  return (
    <AdminShell active="products" title="Produk" subtitle="Kelola katalog peralatan dan layanan" user={user}>
      <CollectionManager kind="products" items={products} categories={categories} />
    </AdminShell>
  );
}
