import { unstable_cache } from "next/cache";

import { query } from "@/lib/db";
import type { Company, ContactMessage, GalleryItem, Product, Project, PublicData, SettingMap, WorkArea } from "@/lib/types";
import { getWorkAreas, workAreasFromNames } from "@/lib/work-areas";

async function loadPublicData(): Promise<PublicData> {
  const [companyRows, productRows, projectRows, galleryRows, settingRows] = await Promise.all([
    query<Company[]>("SELECT * FROM company ORDER BY id LIMIT 1"),
    query<Product[]>("SELECT * FROM products WHERE is_active = 1 ORDER BY sort_order, id"),
    query<Project[]>("SELECT * FROM projects WHERE is_active = 1 ORDER BY sort_order, id"),
    query<GalleryItem[]>("SELECT * FROM gallery WHERE is_active = 1 ORDER BY sort_order, id"),
    query<{ setting_key: string; setting_value: string }[]>("SELECT setting_key, setting_value FROM settings"),
  ]);

  const settings: SettingMap = {};
  for (const row of settingRows) settings[row.setting_key] = row.setting_value;

  let workAreas: WorkArea[];
  try {
    workAreas = await getWorkAreas(false);
  } catch {
    // Fallback untuk hosting yang belum mengizinkan CREATE TABLE.
    workAreas = workAreasFromNames((settings.working_area || "").split(","));
  }

  return {
    company: companyRows[0],
    products: productRows,
    projects: projectRows,
    gallery: galleryRows,
    workAreas,
    settings,
  };
}

export const getPublicData = unstable_cache(loadPublicData, ["mikon-public-data"], {
  revalidate: 3600,
  tags: ["mikon-profile"],
});

export async function getAdminData() {
  const [companyRows, productRows, projectRows, galleryRows, settingRows, messageRows, adminRows] =
    await Promise.all([
      query<Company[]>("SELECT * FROM company ORDER BY id LIMIT 1"),
      query<Product[]>("SELECT * FROM products ORDER BY sort_order, id"),
      query<Project[]>("SELECT * FROM projects ORDER BY sort_order, id"),
      query<GalleryItem[]>("SELECT * FROM gallery ORDER BY sort_order, id"),
      query<{ setting_key: string; setting_value: string }[]>("SELECT setting_key, setting_value FROM settings ORDER BY setting_key"),
      query<ContactMessage[]>("SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC LIMIT 100"),
      query<{ id: number; name: string; email: string; created_at: string }[]>(
        "SELECT id, name, email, created_at FROM admin_users ORDER BY id LIMIT 1",
      ),
    ]);

  const settings: SettingMap = {};
  for (const row of settingRows) settings[row.setting_key] = row.setting_value;

  let workAreas: WorkArea[];
  try {
    workAreas = await getWorkAreas(true);
  } catch {
    workAreas = workAreasFromNames((settings.working_area || "").split(","));
  }

  return {
    company: companyRows[0],
    products: productRows,
    projects: projectRows,
    gallery: galleryRows,
    workAreas,
    settings,
    messages: messageRows,
    admin: adminRows[0],
  };
}
