import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import bcrypt from "bcryptjs";

import { execute, query } from "@/lib/db";

const COOKIE_NAME = "mikon_admin";
const SESSION_DAYS = 7;

function secret() {
  return process.env.ADMIN_SESSION_SECRET || "dev-only-secret-change-me-please-32chars";
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function createToken(userId: number) {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + SESSION_DAYS * 86400_000, nonce: randomBytes(8).toString("hex") }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token: string | undefined): number | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!decoded.uid || decoded.exp < Date.now()) return null;
    return decoded.uid as number;
  } catch {
    return null;
  }
}

export async function login(email: string, password: string) {
  const rows = await query<{ id: number; password_hash: string }[]>(
    "SELECT id, password_hash FROM admin_users WHERE email = ? LIMIT 1",
    [email.trim().toLowerCase()],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return false;
  }
  const store = await cookies();
  store.set(COOKIE_NAME, createToken(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
  return true;
}

export async function logout() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSessionUser() {
  const store = await cookies();
  const uid = verifyToken(store.get(COOKIE_NAME)?.value);
  if (!uid) return null;
  const rows = await query<{ id: number; name: string; email: string }[]>(
    "SELECT id, name, email FROM admin_users WHERE id = ? LIMIT 1",
    [uid],
  );
  return rows[0] || null;
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function changePassword(current: string, next: string) {
  const user = await requireAdmin();
  const rows = await query<{ password_hash: string }[]>(
    "SELECT password_hash FROM admin_users WHERE id = ?",
    [user.id],
  );
  if (!rows[0] || !(await bcrypt.compare(current, rows[0].password_hash))) {
    throw new Error("Password lama tidak benar.");
  }
  if (next.length < 8) throw new Error("Password baru minimal 8 karakter.");
  await execute("UPDATE admin_users SET password_hash = ? WHERE id = ?", [
    await bcrypt.hash(next, 12),
    user.id,
  ]);
}
