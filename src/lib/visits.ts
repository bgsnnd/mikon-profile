import { execute, query } from "@/lib/db";

let ensured = false;

export async function ensureVisitTable() {
  if (ensured) return;
  await execute(`
    CREATE TABLE IF NOT EXISTS site_visits (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      ip_hash VARCHAR(64) NOT NULL DEFAULT '',
      path VARCHAR(255) NOT NULL DEFAULT '/',
      visited_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_visited_at (visited_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  ensured = true;
}

export interface VisitStats {
  today: number;
  month: number;
  total: number;
}

export async function getVisitStats(): Promise<VisitStats> {
  try {
    await ensureVisitTable();

    // Cleanup otomatis: hapus log yang lebih dari 90 hari (biar storage gak penuh)
    // Dijalankan secara asinkron agar dashboard tetap cepat terbuka.
    execute("DELETE FROM site_visits WHERE visited_at < DATE_SUB(NOW(), INTERVAL 90 DAY)").catch(() => {});

    const [todayRows, monthRows, totalRows] = await Promise.all([
      query<{ total: number }[]>("SELECT COUNT(*) AS total FROM site_visits WHERE visited_at >= CURDATE()"),
      query<{ total: number }[]>("SELECT COUNT(*) AS total FROM site_visits WHERE visited_at >= DATE_FORMAT(NOW(), '%Y-%m-01')"),
      query<{ total: number }[]>("SELECT COUNT(*) AS total FROM site_visits"),
    ]);
    return {
      today: Number(todayRows[0]?.total || 0),
      month: Number(monthRows[0]?.total || 0),
      total: Number(totalRows[0]?.total || 0),
    };
  } catch {
    return { today: 0, month: 0, total: 0 };
  }
}
