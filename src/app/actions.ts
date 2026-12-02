"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { changePassword, login, logout, requireAdmin } from "@/lib/auth";
import { ensureCategoryTable } from "@/lib/categories";
import { ensureClientTable } from "@/lib/clients";
import { execute, query, withTransaction } from "@/lib/db";
import { isValidImageUrl, parseHeroInterval } from "@/lib/hero-slides";
import type { Category, HeroSlide } from "@/lib/types";
import { MAP_BOUNDS } from "@/lib/work-area-config";
import { ensureWorkAreaTable } from "@/lib/work-areas";
import { ensureVideoTable, youtubeId } from "@/lib/videos";
import { ipFromHeaders, rateLimit } from "@/lib/rate-limit";

function revalidatePublic() {
  revalidatePath("/");
  // unstable_cache menyimpan hasil getPublicData per tag; revalidatePath saja
  // tidak selalu menghapusnya, jadi tag harus ikut dibersihkan.
  revalidateTag("mikon-profile", { expire: 0 });
}

function str(form: FormData, key: string) {
  return String(form.get(key) ?? "").trim();
}

function int(form: FormData, key: string, fallback = 0) {
  const value = Number(str(form, key));
  return Number.isFinite(value) ? Math.trunc(value) : fallback;
}

function num(form: FormData, key: string, fallback = 0) {
  const value = Number(str(form, key));
  return Number.isFinite(value) ? value : fallback;
}

function isDuplicate(error: unknown) {
  return error instanceof Error && /duplicate|ER_DUP_ENTRY/i.test(error.message);
}

export type ActionState = { ok: boolean; message: string } | null;

export async function loginAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const ip = ipFromHeaders(await headers());
  if (!rateLimit(`login:${ip}`, 10, 15 * 60_000)) {
    return { ok: false, message: "Terlalu banyak percobaan login. Coba lagi dalam 15 menit." };
  }
  const ok = await login(str(form, "email"), str(form, "password"));
  if (!ok) return { ok: false, message: "Email atau password salah." };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

export async function saveCompanyAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const mission = str(form, "mission")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  await execute(
    `UPDATE company SET name=?, tagline=?, about=?, address=?, phone1=?, phone2=?, email=?,
     business_field=?, notary=?, npwp=?, nib=?, logo=?, hero_image=?, vision=?, mission=? WHERE id=1`,
    [
      str(form, "name"), str(form, "tagline"), str(form, "about"), str(form, "address"),
      str(form, "phone1"), str(form, "phone2"), str(form, "email"), str(form, "business_field"),
      str(form, "notary"), str(form, "npwp"), str(form, "nib"), str(form, "logo"),
      str(form, "hero_image"), str(form, "vision"), JSON.stringify(mission),
    ],
  );
  revalidatePublic();
  revalidatePath("/admin/company");
  return { ok: true, message: "Profil perusahaan berhasil disimpan." };
}

export async function saveSettingsAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const keys = ["stats_projects", "stats_years", "stats_cities", "stats_team", "whatsapp_number", "footer_note"];
  await withTransaction(async (conn) => {
    for (const key of keys) {
      await conn.execute(
        `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, str(form, key)],
      );
    }
  });
  revalidatePublic();
  return { ok: true, message: "Pengaturan berhasil disimpan." };
}

export async function saveHeroSlidesAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const raw = str(form, "slides_json");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, message: "Data slideshow tidak valid." };
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    return { ok: false, message: "Minimal harus ada 1 slide hero." };
  }
  if (parsed.length > 20) {
    return { ok: false, message: "Maksimal 20 slide hero." };
  }

  const slides: HeroSlide[] = [];
  for (let i = 0; i < parsed.length; i += 1) {
    const item = parsed[i] as Record<string, unknown> | null;
    if (!item || typeof item !== "object") {
      return { ok: false, message: `Format slide #${i + 1} tidak valid.` };
    }
    const image = String(item.image ?? "").trim().slice(0, 500);
    if (!image || !isValidImageUrl(image)) {
      return { ok: false, message: `Gambar slide #${i + 1} wajib diisi dengan URL gambar yang valid.` };
    }
    slides.push({
      image,
      eyebrow: String(item.eyebrow ?? "").trim().slice(0, 80),
      title: String(item.title ?? "").trim().slice(0, 160),
      badge: String(item.badge ?? "").trim().slice(0, 24),
    });
  }

  const interval = String(parseHeroInterval(str(form, "hero_slide_interval")));
  await withTransaction(async (conn) => {
    for (const [key, value] of [
      ["hero_slides", JSON.stringify(slides)],
      ["hero_slide_interval", interval],
    ]) {
      await conn.execute(
        `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, value],
      );
    }
  });

  revalidatePublic();
  revalidatePath("/admin/company");
  return { ok: true, message: "Slideshow hero berhasil disimpan." };
}

export async function saveCategoryAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  await ensureCategoryTable();

  const id = int(form, "id");
  const kind = str(form, "kind");
  const name = str(form, "name").slice(0, 100);
  if (kind !== "product" && kind !== "gallery") {
    return { ok: false, message: "Jenis kategori tidak valid." };
  }
  if (!name) return { ok: false, message: "Nama kategori wajib diisi." };

  try {
    await withTransaction(async (conn) => {
      let previousName: string | null = null;
      if (id) {
        const [rows] = await conn.execute("SELECT kind, name FROM categories WHERE id = ? LIMIT 1", [id]);
        const current = (rows as Array<{ kind: string; name: string }>)[0];
        if (!current) throw new Error("Kategori tidak ditemukan.");
        if (current.kind !== kind) throw new Error("Jenis kategori tidak bisa diubah.");
        previousName = current.name;
        await conn.execute(
          "UPDATE categories SET kind=?, name=?, sort_order=?, is_active=? WHERE id=?",
          [kind, name, int(form, "sort_order"), int(form, "is_active", 1), id],
        );
      } else {
        await conn.execute(
          "INSERT INTO categories (kind, name, sort_order, is_active) VALUES (?,?,?,?)",
          [kind, name, int(form, "sort_order"), int(form, "is_active", 1)],
        );
      }

      // Rename kategori ikut memperbarui produk/galeri yang memakainya.
      if (previousName && previousName !== name) {
        const table = kind === "product" ? "products" : "gallery";
        await conn.execute(`UPDATE ${table} SET category = ? WHERE category = ?`, [name, previousName]);
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (isDuplicate(error)) {
      return { ok: false, message: `Kategori "${name}" sudah ada untuk jenis ini.` };
    }
    if (message === "Kategori tidak ditemukan." || message === "Jenis kategori tidak bisa diubah.") {
      return { ok: false, message };
    }
    return { ok: false, message: "Gagal menyimpan kategori." };
  }

  revalidatePublic();
  revalidatePath("/admin/categories");
  revalidatePath(kind === "product" ? "/admin/products" : "/admin/gallery");
  return { ok: true, message: id ? "Kategori diperbarui." : "Kategori ditambahkan." };
}

export async function deleteCategoryAction(id: number): Promise<ActionState> {
  await requireAdmin();
  await ensureCategoryTable();

  const categoryRows = await query<Category[]>("SELECT id, kind, name FROM categories WHERE id = ? LIMIT 1", [id]);
  const category = categoryRows[0];
  if (!category) return { ok: false, message: "Kategori tidak ditemukan." };

  const table = category.kind === "product" ? "products" : "gallery";
  const usage = await query<{ total: number }[]>(`SELECT COUNT(*) AS total FROM ${table} WHERE category = ?`, [category.name]);
  if (Number(usage[0]?.total || 0) > 0) {
    return {
      ok: false,
      message: `Kategori "${category.name}" masih dipakai. Pindahkan item ke kategori lain dulu.`,
    };
  }

  await execute("DELETE FROM categories WHERE id = ?", [id]);
  revalidatePublic();
  revalidatePath("/admin/categories");
  revalidatePath(category.kind === "product" ? "/admin/products" : "/admin/gallery");
  return { ok: true, message: `Kategori "${category.name}" dihapus.` };
}

export async function saveProductAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = int(form, "id");
  const values = [
    str(form, "category"), str(form, "code"), str(form, "name"), str(form, "description"),
    str(form, "image"), int(form, "sort_order"), int(form, "is_active", 1),
  ];
  if (id) {
    await execute(
      `UPDATE products SET category=?, code=?, name=?, description=?, image=?, sort_order=?, is_active=? WHERE id=?`,
      [...values, id],
    );
  } else {
    await execute(
      `INSERT INTO products (category, code, name, description, image, sort_order, is_active)
       VALUES (?,?,?,?,?,?,?)`,
      values,
    );
  }
  revalidatePublic();
  revalidatePath("/admin/products");
  return { ok: true, message: id ? "Produk diperbarui." : "Produk ditambahkan." };
}

export async function deleteProductAction(id: number) {
  await requireAdmin();
  await execute("DELETE FROM products WHERE id = ?", [id]);
  revalidatePublic();
  revalidatePath("/admin/products");
}

export async function saveProjectAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = int(form, "id");
  const values = [
    str(form, "name"), str(form, "location"), int(form, "year", new Date().getFullYear()),
    str(form, "scope"), str(form, "partner"), str(form, "image"), int(form, "sort_order"),
    int(form, "is_active", 1),
  ];
  if (id) {
    await execute(
      `UPDATE projects SET name=?, location=?, year=?, scope=?, partner=?, image=?, sort_order=?, is_active=? WHERE id=?`,
      [...values, id],
    );
  } else {
    await execute(
      `INSERT INTO projects (name, location, year, scope, partner, image, sort_order, is_active)
       VALUES (?,?,?,?,?,?,?,?)`,
      values,
    );
  }
  revalidatePublic();
  revalidatePath("/admin/projects");
  return { ok: true, message: id ? "Proyek diperbarui." : "Proyek ditambahkan." };
}

export async function deleteProjectAction(id: number) {
  await requireAdmin();
  await execute("DELETE FROM projects WHERE id = ?", [id]);
  revalidatePublic();
  revalidatePath("/admin/projects");
}

export async function saveGalleryAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = int(form, "id");
  const values = [
    str(form, "title"), str(form, "caption"), str(form, "image"),
    str(form, "category") || "Dokumentasi", int(form, "sort_order"), int(form, "is_active", 1),
  ];
  if (id) {
    await execute(
      `UPDATE gallery SET title=?, caption=?, image=?, category=?, sort_order=?, is_active=? WHERE id=?`,
      [...values, id],
    );
  } else {
    await execute(
      `INSERT INTO gallery (title, caption, image, category, sort_order, is_active) VALUES (?,?,?,?,?,?)`,
      values,
    );
  }
  revalidatePublic();
  revalidatePath("/admin/gallery");
  return { ok: true, message: id ? "Foto diperbarui." : "Foto ditambahkan." };
}

export async function deleteGalleryAction(id: number) {
  await requireAdmin();
  await execute("DELETE FROM gallery WHERE id = ?", [id]);
  revalidatePublic();
  revalidatePath("/admin/gallery");
}

export async function saveVideoAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  await ensureVideoTable();

  const id = int(form, "id");
  const title = str(form, "title").slice(0, 255);
  const source = str(form, "source") === "file" ? "file" : "youtube";
  const videoUrl = str(form, "video_url").slice(0, 500);

  if (!title) return { ok: false, message: "Judul video wajib diisi." };
  if (!videoUrl) return { ok: false, message: source === "file" ? "File video wajib diunggah." : "URL video YouTube wajib diisi." };

  if (source === "youtube") {
    if (!youtubeId(videoUrl)) {
      return { ok: false, message: "URL YouTube tidak valid. Contoh: https://www.youtube.com/watch?v=xxxxxxxxxxx" };
    }
  } else {
    // Hanya izinkan path upload lokal untuk mencegah referensi file liar.
    if (!/^\/uploads\/videos\/[A-Za-z0-9._/-]+\.(mp4|webm|mov|m4v)$/i.test(videoUrl)) {
      return { ok: false, message: "File video tidak valid. Unggah video melalui form." };
    }
  }

  const values = [
    title,
    str(form, "description").slice(0, 500),
    source,
    videoUrl,
    str(form, "thumbnail").slice(0, 500),
    int(form, "sort_order"),
    int(form, "is_active", 1),
  ];

  if (id) {
    await execute(
      `UPDATE videos SET title=?, description=?, source=?, video_url=?, thumbnail=?, sort_order=?, is_active=? WHERE id=?`,
      [...values, id],
    );
  } else {
    await execute(
      `INSERT INTO videos (title, description, source, video_url, thumbnail, sort_order, is_active) VALUES (?,?,?,?,?,?,?)`,
      values,
    );
  }

  revalidatePublic();
  revalidatePath("/admin/videos");
  return { ok: true, message: id ? "Video diperbarui." : "Video ditambahkan." };
}

export async function deleteVideoAction(id: number) {
  await requireAdmin();
  await ensureVideoTable();
  await execute("DELETE FROM videos WHERE id = ?", [id]);
  revalidatePublic();
  revalidatePath("/admin/videos");
}

export async function saveClientAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  await ensureClientTable();

  const id = int(form, "id");
  const name = str(form, "name").slice(0, 255);
  const logo = str(form, "logo").slice(0, 500);
  if (!name) return { ok: false, message: "Nama klien wajib diisi." };

  const values = [name, logo, int(form, "sort_order"), int(form, "is_active", 1)];
  if (id) {
    await execute(
      `UPDATE clients SET name=?, logo=?, sort_order=?, is_active=? WHERE id=?`,
      [...values, id],
    );
  } else {
    await execute(
      `INSERT INTO clients (name, logo, sort_order, is_active) VALUES (?,?,?,?)`,
      values,
    );
  }

  revalidatePublic();
  revalidatePath("/admin/clients");
  return { ok: true, message: id ? "Klien diperbarui." : "Klien ditambahkan." };
}

export async function deleteClientAction(id: number) {
  await requireAdmin();
  await ensureClientTable();
  await execute("DELETE FROM clients WHERE id = ?", [id]);
  revalidatePublic();
  revalidatePath("/admin/clients");
}

export async function saveWorkAreaAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  await ensureWorkAreaTable();

  const id = int(form, "id");
  const city = str(form, "city");
  const lat = num(form, "lat");
  const lng = num(form, "lng");

  if (!city) return { ok: false, message: "Nama kota wajib diisi." };
  if (lat < MAP_BOUNDS.minLat || lat > MAP_BOUNDS.maxLat || lng < MAP_BOUNDS.minLng || lng > MAP_BOUNDS.maxLng) {
    return { ok: false, message: `Koordinat harus berada di rentang peta: lat ${MAP_BOUNDS.minLat} s.d. ${MAP_BOUNDS.maxLat}, lng ${MAP_BOUNDS.minLng} s.d. ${MAP_BOUNDS.maxLng}.` };
  }

  const values = [city, lat, lng, int(form, "sort_order"), int(form, "is_active", 1)];
  try {
    if (id) {
      await execute(
        `UPDATE work_areas SET city=?, lat=?, lng=?, sort_order=?, is_active=? WHERE id=?`,
        [...values, id],
      );
    } else {
      await execute(
        `INSERT INTO work_areas (city, lat, lng, sort_order, is_active) VALUES (?,?,?,?,?)`,
        values,
      );
    }
  } catch (error) {
    return { ok: false, message: error instanceof Error && error.message.includes("Duplicate")
      ? `Kota "${city}" sudah ada.`
      : "Gagal menyimpan wilayah kerja." };
  }

  revalidatePublic();
  revalidatePath("/admin/work-areas");
  return { ok: true, message: id ? "Wilayah kerja diperbarui." : "Wilayah kerja ditambahkan." };
}

export async function deleteWorkAreaAction(id: number) {
  await requireAdmin();
  await ensureWorkAreaTable();
  await execute("DELETE FROM work_areas WHERE id = ?", [id]);
  revalidatePublic();
  revalidatePath("/admin/work-areas");
}

export async function markMessageReadAction(id: number) {
  await requireAdmin();
  await execute("UPDATE contact_messages SET is_read = 1 WHERE id = ?", [id]);
  revalidatePath("/admin/inbox");
}

export async function deleteMessageAction(id: number) {
  await requireAdmin();
  await execute("DELETE FROM contact_messages WHERE id = ?", [id]);
  revalidatePath("/admin/inbox");
}

export async function changePasswordAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  try {
    await changePassword(str(form, "current"), str(form, "next"));
    return { ok: true, message: "Password berhasil diubah." };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal mengubah password." };
  }
}

export async function submitContactAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  const ip = ipFromHeaders(await headers());
  if (!rateLimit(`contact:${ip}`, 5, 60 * 60_000)) {
    return { ok: false, message: "Terlalu banyak pesan dikirim. Coba lagi dalam 1 jam." };
  }
  const name = str(form, "name");
  const message = str(form, "message");
  if (!name || !message) return { ok: false, message: "Nama dan pesan wajib diisi." };
  await execute(
    `INSERT INTO contact_messages (name, company, phone, email, message) VALUES (?,?,?,?,?)`,
    [name, str(form, "company"), str(form, "phone"), str(form, "email"), message],
  );
  revalidatePath("/admin/inbox");
  return { ok: true, message: "Terima kasih! Pesan kamu sudah kami terima." };
}
