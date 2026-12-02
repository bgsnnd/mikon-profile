import { execute, query } from "@/lib/db";
import type { Client } from "@/lib/types";

let ensured = false;

export async function ensureClientTable() {
  if (ensured) return;
  await execute(`
    CREATE TABLE IF NOT EXISTS clients (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL,
      logo VARCHAR(500) NOT NULL DEFAULT '',
      sort_order INT NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      PRIMARY KEY (id),
      KEY idx_clients_order (sort_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  ensured = true;
}

export async function getClients(includeInactive = false): Promise<Client[]> {
  await ensureClientTable();
  return query<Client[]>(
    `SELECT id, name, logo, sort_order, is_active FROM clients
     ${includeInactive ? "" : "WHERE is_active = 1"}
     ORDER BY sort_order, id`,
  );
}
