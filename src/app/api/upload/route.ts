import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";

import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth";
import { ipFromHeaders, rateLimit } from "@/lib/rate-limit";

const ALLOWED: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};
const MAX_BYTES = 5 * 1024 * 1024;

function hasImageSignature(buffer: Buffer, ext: string) {
  if (ext === ".jpg" || ext === ".jpeg") {
    return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === ".png") {
    return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (ext === ".webp") {
    return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  }
  return false;
}

export async function POST(request: Request) {
  if (!(await getSessionUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = ipFromHeaders(request.headers);
  if (!rateLimit(`upload:${ip}`, 20, 60 * 60_000)) {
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

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BYTES + 64 * 1024) {
    return NextResponse.json({ error: "Ukuran maksimal 5 MB." }, { status: 413 });
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File tidak ditemukan." }, { status: 400 });
  }

  const ext = extname(file.name).toLowerCase();
  const expectedType = ALLOWED[ext];
  if (!expectedType) {
    return NextResponse.json({ error: "Format harus JPG, PNG, atau WEBP." }, { status: 400 });
  }
  if (file.type && file.type !== expectedType) {
    return NextResponse.json({ error: "Tipe file tidak sesuai ekstensi." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Ukuran maksimal 5 MB." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasImageSignature(buffer, ext)) {
    return NextResponse.json({ error: "Isi file bukan gambar yang valid." }, { status: 400 });
  }

  const yearMonth = new Date().toISOString().slice(0, 7);
  const dir = resolve(process.cwd(), "public", "uploads", yearMonth);
  await mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${randomBytes(6).toString("hex")}${ext}`;
  await writeFile(join(dir, name), buffer);

  return NextResponse.json({ url: `/uploads/${yearMonth}/${name}` });
}
