import { DEFAULT_CATEGORIES } from "@/lib/constants";
import { execute, query } from "@/lib/db";
import type { Category } from "@/lib/types";

let ensured = false;

export async function ensureCategoryTable() {
  if (ensured) return;

  // Hanya seed saat tabel benar-benar baru. Jika admin menghapus semua kategori,
  // data tersebut tidak boleh muncul lagi-sendiri.
  const existing = await query<{ total: number }[]>(
    `SELECT COUNT(*) AS total FROM information_schema.tables
     WHERE table_schema = DATABASE() AND table_name = 'categories'`,
  );
  const isNew = Number(existing[0]?.total || 0) === 0;

  await execute(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      kind ENUM('product','gallery') NOT NULL,
      name VARCHAR(100) NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      PRIMARY KEY (id),
      UNIQUE KEY uk_category_kind_name (kind, name),
      KEY idx_category_order (kind, sort_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  if (isNew) {
    for (let index = 0; index < DEFAULT_CATEGORIES.length; index += 1) {
      const { kind, name } = DEFAULT_CATEGORIES[index];
      await execute(
        `INSERT IGNORE INTO categories (kind, name, sort_order, is_active) VALUES (?, ?, ?, 1)`,
        [kind, name, index],
      );
    }
  }

  ensured = true;
}

export async function getCategories(kind?: Category["kind"]): Promise<Category[]> {
  await ensureCategoryTable();
  return query<Category[]>(
    `SELECT id, kind, name, sort_order, is_active FROM categories
     ${kind ? "WHERE kind = ?" : ""}
     ORDER BY kind, sort_order, id`,
    kind ? [kind] : [],
  );
}
