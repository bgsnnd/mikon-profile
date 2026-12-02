import { unstable_cache } from "next/cache";

import { getCategories } from "@/lib/categories";
import { getClients } from "@/lib/clients";
import { query } from "@/lib/db";
import type { Category, Client, Company, ContactMessage, GalleryItem, Product, Project, PublicCompany, PublicData, SettingMap, Video, WorkArea } from "@/lib/types";
import { getVisitStats } from "@/lib/visits";
import { getVideos } from "@/lib/videos";
import { getWorkAreas, workAreasFromNames } from "@/lib/work-areas";

function toPublicCompany(company: Company): PublicCompany {
  return {
    id: company.id,
    name: company.name,
    tagline: company.tagline,
    about: company.about,
    address: company.address,
    phone1: company.phone1,
    phone2: company.phone2,
    email: company.email,
    nib: company.nib,
    logo: company.logo,
    hero_image: company.hero_image,
    vision: company.vision,
    mission: company.mission,
    updated_at: company.updated_at,
  };
}

function categoriesFromItems(kind: Category["kind"], names: string[]): Category[] {
  return [...new Set(names.filter(Boolean))].map((name, index) => ({
    id: -(index + 1),
    kind,
    name,
    sort_order: index,
    is_active: 1,
  }));
}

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

  let categories: Category[];
  try {
    categories = (await getCategories()).filter((item) => item.is_active);
  } catch {
    categories = [
      ...categoriesFromItems("product", productRows.map((item) => item.category)),
      ...categoriesFromItems("gallery", galleryRows.map((item) => item.category)),
    ];
  }

  let videos: Video[];
  try {
    videos = await getVideos(false);
  } catch {
    videos = [];
  }

  let clients: Client[];
  try {
    clients = await getClients(false);
  } catch {
    clients = [];
  }

  return {
    company: toPublicCompany(companyRows[0]),
    products: productRows,
    projects: projectRows,
    gallery: galleryRows,
    categories,
    workAreas,
    settings,
    clients,
    videos,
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

  let categories: Category[];
  try {
    categories = await getCategories();
  } catch {
    categories = [
      ...categoriesFromItems("product", productRows.map((item) => item.category)),
      ...categoriesFromItems("gallery", galleryRows.map((item) => item.category)),
    ];
  }

  let videos: Video[];
  try {
    videos = await getVideos(true);
  } catch {
    videos = [];
  }

  let clients: Client[];
  try {
    clients = await getClients(true);
  } catch {
    clients = [];
  }

  return {
    company: companyRows[0],
    products: productRows,
    projects: projectRows,
    gallery: galleryRows,
    categories,
    workAreas,
    settings,
    messages: messageRows,
    admin: adminRows[0],
    visits: await getVisitStats(),
    clients,
    videos,
  };
}
