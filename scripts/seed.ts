import bcrypt from "bcryptjs";
import { config as loadEnv } from "dotenv";
import mysql, { type RowDataPacket } from "mysql2/promise";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { DEFAULT_CATEGORIES } from "../src/lib/constants";
import { execute, getPool, query } from "../src/lib/db";

loadEnv({ path: ".env.local" });
loadEnv();

async function main() {
  const schema = readFileSync(resolve(process.cwd(), "src/lib/schema.sql"), "utf8");
  const dbName = process.env.DB_NAME || "mikon_profile";
  if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
    throw new Error("DB_NAME hanya boleh berisi huruf, angka, dan underscore.");
  }
  const bootstrap = mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
  });
  await bootstrap.execute(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await bootstrap.end();

  const pool = getPool();
  for (const statement of schema.split(";").map((s) => s.trim()).filter(Boolean)) {
    await pool.execute(statement);
  }
  for (let index = 0; index < DEFAULT_CATEGORIES.length; index += 1) {
    const { kind, name } = DEFAULT_CATEGORIES[index];
    await execute(
      "INSERT IGNORE INTO categories (kind, name, sort_order, is_active) VALUES (?,?,?,1)",
      [kind, name, index],
    );
  }

  const adminEmail = process.env.ADMIN_EMAIL || "admin@mikon.co.id";
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) throw new Error("ADMIN_PASSWORD wajib diisi sebelum menjalankan seeder.");
  const hash = await bcrypt.hash(adminPassword, 12);
  await execute(
    `INSERT INTO admin_users (name, email, password_hash) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE name = VALUES(name)`,
    ["Administrator", adminEmail, hash],
  );

  const company = {
    name: "CV. SRITY MITRA KONSTRUKSI",
    tagline: "Batching Plant Contractor & Supplier",
    about:
      "CV. Srity Mitra Konstruksi merupakan salah satu perusahaan di Kabupaten Mojokerto yang bergerak di bidang pengadaan barang dan jasa dalam bidang konstruksi, mekanik, elektrik, dan engineering. Kami menawarkan kerja sama dengan berbagai perusahaan nasional maupun instansi pemerintah berdasarkan bidang keahlian kami. Berpengalaman dalam pembangunan di sektor perbetonan / readymix, fabrikasi mesin batching plant, stone crusher, dan mesin pendukung lainnya.",
    address: "Jln. Raya Pugeran, Dsn. Pugeran, RT.005/RW.002, Ds. Pugeran, Kec. Gondang, Kab. Mojokerto",
    phone1: "0823-5434-6004",
    phone2: "0838-3054-6444",
    email: "mikon.company@gmail.com",
    business_field: "Construction, Mechanical, Electrical and Engineering",
    notary: "28 / 30 Mei 2024",
    npwp: "19.783.063.1-602.000",
    nib: "2706240116344",
    logo: "/mikon-logo.png",
    hero_image: "/uploads/seed/batching-plant-pati.jpg",
    vision:
      "Menjadi perusahaan konstruksi, mekanikal, elektrikal, dan engineering yang terpercaya, unggul dalam kualitas, inovatif dalam solusi, serta berkontribusi pada pembangunan berkelanjutan di Indonesia.",
    mission: [
      "Memberikan layanan pengadaan barang dan jasa konstruksi yang mengutamakan kualitas, keselamatan, ketepatan waktu, dan kepuasan pelanggan.",
      "Mengembangkan kompetensi sumber daya manusia secara berkelanjutan untuk mendukung profesionalitas dan kinerja terbaik.",
      "Menghasilkan inovasi dalam sektor perbetonan, ready mix, dan fabrikasi mesin industri konstruksi yang efektif dan efisien.",
      "Membangun kemitraan strategis dengan perusahaan nasional maupun instansi pemerintah berdasarkan kepercayaan dan integritas.",
      "Mengutamakan kepatuhan terhadap standar teknis, lingkungan, dan regulasi dalam setiap proyek yang dilaksanakan.",
    ],
  };

  const existingCompany = await query<RowDataPacket & { id: number }[]>(
    "SELECT id FROM company LIMIT 1",
  );
  if (existingCompany.length === 0) {
    await execute(
      `INSERT INTO company (name, tagline, about, address, phone1, phone2, email,
       business_field, notary, npwp, nib, logo, hero_image, vision, mission)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        company.name, company.tagline, company.about, company.address, company.phone1,
        company.phone2, company.email, company.business_field, company.notary, company.npwp,
        company.nib, company.logo, company.hero_image, company.vision,
        JSON.stringify(company.mission),
      ],
    );
  }

  const products: Array<[string, string, string, string]> = [
    ["Batching Plant", "Mikon BP 40 Dry", "Batching plant kapasitas 40 m³/jam dengan sistem dry mix.", "/uploads/seed/batching-plant-orange.jpg"],
    ["Batching Plant", "Mikon BP 60 Dry", "Batching plant kapasitas 60 m³/jam dengan sistem dry mix.", "/uploads/seed/batching-plant-pati.jpg"],
    ["Batching Plant", "Mikon BP 40 Wet", "Batching plant kapasitas 40 m³/jam dengan sistem wet mix.", "/uploads/seed/batching-plant-twin-silo.jpg"],
    ["Batching Plant", "Mikon BP 60 Wet", "Batching plant kapasitas 60 m³/jam dengan sistem wet mix.", "/uploads/seed/batching-plant-orange.jpg"],
    ["Stone Crusher", "Mikon SC 40 - 60", "Stone crusher kapasitas 40–60 ton/jam untuk produksi agregat.", "/uploads/seed/stone-crusher-plant.jpg"],
    ["Stone Crusher", "Mikon SC 60 - 120", "Stone crusher kapasitas 60–120 ton/jam untuk produksi agregat skala besar.", "/uploads/seed/stone-crusher-fabrikasi.jpg"],
    ["Semen Transfer", "Mikon SMT 5 Ton", "Semen transfer kapasitas 5 ton untuk sistem distribusi semen.", "/uploads/seed/semen-transfer.jpg"],
    ["Silo Concrete", "Mikon SL 40 Ton", "Silo penyimpanan material kapasitas 40 ton.", "/uploads/seed/silo-blue-sky.jpg"],
    ["Silo Concrete", "Mikon SL 60 Ton", "Silo penyimpanan material kapasitas 60 ton.", "/uploads/seed/silo-blue-sky.jpg"],
    ["Mobile Plant", "Mikon MP 0.5", "Mobile plant untuk produksi beton micromix dengan sistem otomatis.", "/uploads/seed/mobile-plant.jpg"],
    ["Smart System", "Mikon Smart-BP", "Kit upgrade batching plant otomatis berbasis PLC, HMI & web report data.", "/uploads/seed/panel-smart-bp.jpg"],
    ["Konveyor", "Konveyor Matrial", "Konveyor material untuk pendukung alur produksi batching plant dan crusher.", "/uploads/seed/stone-crusher-plant.jpg"],
    ["Crusher Part", "Jaw to Jaw", "Penyusunan crusher jaw to jaw untuk kebutuhan produksi agregat.", "/uploads/seed/stone-crusher-fabrikasi.jpg"],
    ["Crusher Part", "Jaw to Cone", "Penyusunan crusher jaw to cone untuk kebutuhan produksi agregat.", "/uploads/seed/stone-crusher-plant.jpg"],
  ];
  const productCount = await query<RowDataPacket & { total: number }[]>(
    "SELECT COUNT(*) AS total FROM products",
  );
  if (productCount[0].total === 0) {
    let i = 0;
    for (const [category, name, description, image] of products) {
      await execute(
        `INSERT INTO products (category, code, name, description, image, sort_order)
         VALUES (?,?,?,?,?,?)`,
        [category, name.toUpperCase().replace(/[^A-Z0-9]/g, "-"), name, description, image, i++],
      );
    }
  }

  const projects: Array<[string, string, number, string, string]> = [
    ["Pembangunan Stone Crusher Kapasitas 60 - 120", "Palu", 2024, "Fabrikasi, Instalasi & Commissioning", "PT. Rajawali Puncak Jayawijaya"],
    ["Pembangunan Batching Plant 60 Dry", "Merauke", 2024, "Fabrikasi, Instalasi & Commissioning", "PT. Sarana Rajawali Indonesia"],
    ["Pemindahan Batching Plant 60 Wet", "Jayapura", 2024, "Rekondisi & Instalasi", "PT. Rajawali Puncak Jayawijaya"],
    ["Pembuatan Mobile Plant", "Mojokerto", 2024, "Fabrikasi", "PT. Rajawali Puncak Jayawijaya"],
    ["Pembangunan Batching Plant 60 Wet", "Demak", 2024, "Rekondisi", "PT. Nurcahya Jaya Mandiri"],
    ["Pembangunan Batching Plant 60 Dry", "Pati", 2025, "Fabrikasi, Instalasi & Commissioning", "PT. Mitra Karya Propran"],
    ["Pembangunan Batching Plant 60 Wet", "Sorong", 2025, "Fabrikasi, Instalasi & Commissioning", "PT. Rajawali Puncak Jayawijaya"],
    ["Pembangunan Semen Transfer 10 Ton", "Mojokerto", 2025, "Fabrikasi & Rekondisi", "PT. Sarana Logistik Indonesia"],
    ["Pembangunan Semen Transfer 5 Ton", "Mojokerto", 2025, "Fabrikasi & Rekondisi", "PT. Maxipilar Indonesia"],
    ["Pembangunan Silo 60 Ton", "Mojokerto", 2025, "Fabrikasi & Rekondisi", "PT. Maxipilar Indonesia"],
    ["Pembangunan Batching Plant 60 Wet", "Mojokerto", 2025, "Fabrikasi & Rekondisi", "PT. Maxipilar Indonesia"],
    ["Instalasi Batching Plant 60 Wet", "Rote", 2025, "Instalasi & Commissioning", "PT. Sarana Armada Beton"],
    ["Supply Sparepart Batching Plant", "Malang", 2025, "Supply", "PT. Aneka Mesin"],
    ["Fabrikasi Semen Transfer 5 Ton", "Mojokerto", 2025, "Fabrikasi", "PT. Sarana Logistik Indonesia"],
    ["Pembangunan Batching Plant 40 Dry", "Tulungagung", 2026, "Fabrikasi, Instalasi & Commissioning", "PT. Sumber Joyo Abadi"],
    ["Instalasi Batching Plant 60 Wet", "Magelang", 2026, "Instalasi & Commissioning", "PT. Nurcahya Jaya Mandiri"],
    ["Pembangunan Batching Plant 40 Dry", "Ponorogo", 2026, "Fabrikasi, Instalasi & Commissioning", "PT. Aneka Mesin"],
    ["Pembangunan Silica Sand and Purify Plant", "Tuban", 2026, "Fabrikasi, Instalasi & Commissioning", "PT. Tricakra Indonesia"],
  ];
  const projectCount = await query<RowDataPacket & { total: number }[]>(
    "SELECT COUNT(*) AS total FROM projects",
  );
  if (projectCount[0].total === 0) {
    let i = 0;
    const images = [
      "/uploads/seed/stone-crusher-plant.jpg", "/uploads/seed/batching-plant-pati.jpg",
      "/uploads/seed/batching-plant-orange.jpg", "/uploads/seed/mobile-plant.jpg",
      "/uploads/seed/batching-plant-twin-silo.jpg", "/uploads/seed/batching-plant-orange.jpg",
    ];
    for (const [name, location, year, scope, partner] of projects) {
      await execute(
        `INSERT INTO projects (name, location, year, scope, partner, image, sort_order)
         VALUES (?,?,?,?,?,?,?)`,
        [name, location, year, scope, partner, images[i % images.length], i++],
      );
    }
  }

  const settings: Array<[string, string]> = [
    ["stats_projects", "18"],
    ["stats_years", "3"],
    ["stats_cities", "12"],
    ["stats_team", "40+"],
    ["whatsapp_number", "6282334346004"],
    ["working_area", "Palu, Jayapura, Sorong, Merauke, Rote, Pati, Demak, Mojokerto, Malang, Tulungagung, Ponorogo, Tuban"],
    ["footer_note", "Batching Plant Contractor & Supplier — Mojokerto, Indonesia"],
  ];
  for (const [key, value] of settings) {
    await execute(
      `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, value],
    );
  }

  const workAreas: Array<[string, number, number]> = [
    ["Palu", -0.9066, 119.9621],
    ["Jayapura", -2.535, 140.6714],
    ["Sorong", -0.9066, 131.3135],
    ["Merauke", -8.5231, 140.3738],
    ["Rote", -10.9515, 123.1459],
    ["Pati", -6.7622, 111.1001],
    ["Demak", -6.8995, 110.5049],
    ["Mojokerto", -7.103, 112.5126],
    ["Malang", -7.9977, 112.8432],
    ["Tulungagung", -8.0971, 111.9977],
    ["Ponorogo", -7.8888, 111.5583],
    ["Tuban", -6.9089, 112.2433],
  ];
  const workAreaCount = await query<RowDataPacket & { total: number }[]>(
    "SELECT COUNT(*) AS total FROM work_areas",
  );
  if (workAreaCount[0].total === 0) {
    for (let index = 0; index < workAreas.length; index += 1) {
      const [city, lat, lng] = workAreas[index];
      await execute(
        `INSERT INTO work_areas (city, lat, lng, sort_order, is_active) VALUES (?, ?, ?, ?, 1)`,
        [city, lat, lng, index],
      );
    }
  }

  const galleryCount = await query<RowDataPacket & { total: number }[]>(
    "SELECT COUNT(*) AS total FROM gallery",
  );
  if (galleryCount[0].total === 0) {
    const gallery: Array<[string, string, string]> = [
      ["Batching Plant 60 Dry — Pati", "Fabrikasi, instalasi & commissioning", "/uploads/seed/batching-plant-pati.jpg"],
      ["Fabrikasi Stone Crusher", "Proses fabrikasi di workshop Mojokerto", "/uploads/seed/stone-crusher-fabrikasi.jpg"],
      ["Batching Plant di Lapangan", "Instalasi batching plant", "/uploads/seed/batching-plant-orange.jpg"],
      ["Stone Crusher Plant", "Plant produksi agregat", "/uploads/seed/stone-crusher-plant.jpg"],
      ["Batching Plant Twin Silo", "Konfigurasi batching plant dengan dua silo", "/uploads/seed/batching-plant-twin-silo.jpg"],
      ["Semen Transfer", "Fabrikasi semen transfer 5 ton", "/uploads/seed/semen-transfer.jpg"],
      ["Mobile Plant", "Mobile plant siap operasional", "/uploads/seed/mobile-plant.jpg"],
      ["Mikon Smart-BP Panel", "Panel kontrol otomatis berbasis PLC & HMI", "/uploads/seed/panel-smart-bp.jpg"],
      ["Silo Concrete", "Silo concrete dengan background langit biru", "/uploads/seed/silo-blue-sky.jpg"],
    ];
    let i = 0;
    for (const [title, caption, image] of gallery) {
      await execute(
        `INSERT INTO gallery (title, caption, image, category, sort_order)
         VALUES (?,?,?,'Dokumentasi',?)`,
        [title, caption, image, i++],
      );
    }
  }

  console.log("✓ Seed selesai. Admin:", adminEmail);
  await pool.end();
}

main().catch((error) => {
  console.error("Seed gagal:", error);
  process.exit(1);
});
