import { execute, query } from "@/lib/db";
import type { Video } from "@/lib/types";

export { youtubeEmbed, youtubeId, youtubeThumbnail, youtubeWatch } from "@/lib/youtube";

let ensured = false;

export async function ensureVideoTable() {
  if (ensured) return;
  await execute(`
    CREATE TABLE IF NOT EXISTS videos (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      description VARCHAR(500) NOT NULL DEFAULT '',
      video_url VARCHAR(500) NOT NULL,
      thumbnail VARCHAR(500) NOT NULL DEFAULT '',
      sort_order INT NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      PRIMARY KEY (id),
      KEY idx_videos_order (sort_order, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  ensured = true;
}

export async function getVideos(includeInactive = false): Promise<Video[]> {
  await ensureVideoTable();
  return query<Video[]>(
    `SELECT id, title, description, video_url, thumbnail, sort_order, is_active FROM videos
     ${includeInactive ? "" : "WHERE is_active = 1"}
     ORDER BY sort_order, id`,
  );
}
