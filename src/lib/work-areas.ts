import { execute, query } from "@/lib/db";
import { DEFAULT_WORK_AREAS } from "@/lib/work-area-config";
import type { WorkArea } from "@/lib/types";

let ensured = false;

export async function ensureWorkAreaTable() {
  if (ensured) return;
  await execute(`
    CREATE TABLE IF NOT EXISTS work_areas (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      city VARCHAR(150) NOT NULL,
      lat DECIMAL(9,5) NOT NULL,
      lng DECIMAL(9,5) NOT NULL,
      sort_order INT NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      PRIMARY KEY (id),
      UNIQUE KEY uk_work_area_city (city),
      KEY idx_work_area_order (sort_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const rows = await query<{ total: number }[]>("SELECT COUNT(*) AS total FROM work_areas");
  if (Number(rows[0]?.total || 0) === 0) {
    for (let index = 0; index < DEFAULT_WORK_AREAS.length; index += 1) {
      const [city, lat, lng] = DEFAULT_WORK_AREAS[index];
      await execute(
        `INSERT IGNORE INTO work_areas (city, lat, lng, sort_order, is_active)
         VALUES (?, ?, ?, ?, 1)`,
        [city, lat, lng, index],
      );
    }
  }
  ensured = true;
}

type WorkAreaRow = Omit<WorkArea, "lat" | "lng"> & { lat: string | number; lng: string | number };

function normalize(rows: WorkAreaRow[]): WorkArea[] {
  return rows.map((row) => ({
    ...row,
    lat: Number(row.lat),
    lng: Number(row.lng),
    is_active: Number(row.is_active),
    sort_order: Number(row.sort_order),
  }));
}

export async function getWorkAreas(includeInactive = false): Promise<WorkArea[]> {
  await ensureWorkAreaTable();
  const rows = await query<WorkAreaRow[]>(
    `SELECT id, city, lat, lng, sort_order, is_active FROM work_areas
     ${includeInactive ? "" : "WHERE is_active = 1"}
     ORDER BY sort_order, id`,
  );
  return normalize(rows);
}

export function workAreasFromNames(names: string[]): WorkArea[] {
  return names
    .map((name) => name.trim())
    .filter(Boolean)
    .map((city, index) => {
      const match = DEFAULT_WORK_AREAS.find((item) => item[0] === city);
      return {
        id: -(index + 1),
        city,
        lat: match ? match[1] : -7.25,
        lng: match ? match[2] : 112.75,
        sort_order: index,
        is_active: 1,
      };
    });
}
