import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";

import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth";
import { ipFromHeaders, rateLimit } from "@/lib/rate-limit";

const MAX_BYTES = 60 * 1024 * 1024; // 60 MB (setelah kompresi client idealnya jauh lebih kecil)
const ALLOWED = new Set([".mp4", ".webm", ".mov", ".m4v"]);

export async function POST(request: Request) {
  if (!(await getSessionUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = ipFromHeaders(request.headers);
  if (!rateLimit(`upload-video:${ip}`, 20, 60 * 60_000)) {
    return NextResponse.json({ error: "Terlalu banyak upload video. Coba lagi dalam 1 jam." }, { status: 429 });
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
  if (!ALLOWED.has(ext)) {
    return NextResponse.json({ error: "Format video harus MP4, WEBM, atau MOV." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Ukuran video maksimal 60 MB setelah kompresi." }, { status: 400 });
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());

    // Validasi magic bytes sederhana untuk mencegah file palsu.
    const head = buffer.subarray(0, 12);
    const isMp4 = head.length >= 8 && head.subarray(4, 8).toString("ascii") === "ftyp";
    const isWebm = head.length >= 4 && head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3;
    if (!isMp4 && !isWebm) {
      return NextResponse.json({ error: "File video tidak valid." }, { status: 400 });
    }

    const yearMonth = new Date().toISOString().slice(0, 7);
    const dir = resolve(process.cwd(), "public", "uploads", "videos", yearMonth);
    await mkdir(dir, { recursive: true });

    const safeExt = isWebm ? ".webm" : ".mp4";
    const name = `${Date.now()}-${randomBytes(6).toString("hex")}${safeExt}`;
    await writeFile(join(dir, name), buffer);

    return NextResponse.json({ url: `/uploads/videos/${yearMonth}/${name}` });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mengunggah video." },
      { status: 400 },
    );
  }
}
