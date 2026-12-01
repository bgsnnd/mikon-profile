import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { ensureVisitTable, getVisitStats } from "@/lib/visits";
import { execute } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const h = await headers();
    const ip = h.get("x-forwarded-for") || h.get("x-real-ip") || "unknown";
    const ipHash = createHash("sha256").update(ip).digest("hex");
    const { path } = await request.json().catch(() => ({ path: "/" }));

    await ensureVisitTable();
    // Log visit tanpa menunggu response (fire and forget)
    await execute("INSERT INTO site_visits (ip_hash, path) VALUES (?, ?)", [
      ipHash,
      String(path || "/").slice(0, 255),
    ]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
