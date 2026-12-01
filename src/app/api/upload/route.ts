import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import sharp from "sharp";

import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth";
import { ipFromHeaders, rateLimit } from "@/lib/rate-limit";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB limit sebelum dicompress

export async function POST(request: Request) {
  if (!(await getSessionUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = ipFromHeaders(request.headers);
  if (!rateLimit(`upload:${ip}`, 30, 60 * 60_000)) {
    return NextResponse.json({ error: "Terlalu banyak upload. Coba lagi dalam 1 jam." }, { status: 429 });
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Origin tidak valid." }, { status: 403 });
    }
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
  }

  const ext = extname(file.name).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)) {
    return NextResponse.json({ error: "Format harus JPG, PNG, atau WEBP." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Ukuran maksimal 10 MB." }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());

    // Auto-compress & resize via Sharp -> WebP berkualitas tinggi & ringan
    const compressed = await sharp(buffer)
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();

    const yearMonth = new Date().toISOString().slice(0, 7);
    const dir = resolve(process.cwd(), "public", "uploads", yearMonth);
    await mkdir(dir, { recursive: true });

    const name = `${Date.now()}-${randomBytes(6).toString("hex")}.webp`;
    await writeFile(join(dir, name), compressed);

    return NextResponse.json({ url: `/uploads/${yearMonth}/${name}` });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal memproses gambar." },
      { status: 400 },
    );
  }
}
