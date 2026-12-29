import { createCookie, redirect } from "react-router";

/**
 * Lightweight admin gate for /admin.
 * - ADMIN_PASSWORD set  -> password login, signed session cookie.
 * - ADMIN_PASSWORD unset -> open in non-production (demo mode), locked in production.
 */
const adminCookie = createCookie("cs_admin", {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 12,
  secrets: [process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "clutchscale-dev-session-secret"],
});

export type AdminMode = "password" | "demo-open" | "locked";

export function getAdminMode(): AdminMode {
  if (process.env.ADMIN_PASSWORD) return "password";
  return process.env.NODE_ENV === "production" ? "locked" : "demo-open";
}

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < Math.max(ab.length, bb.length); i++) diff |= (ab[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

export async function isAdminAuthenticated(request: Request): Promise<boolean> {
  const mode = getAdminMode();
  if (mode === "demo-open") return true;
  if (mode === "locked") return false;
  const value = await adminCookie.parse(request.headers.get("Cookie"));
  return value === "ok";
}

export async function requireAdmin(request: Request): Promise<void> {
  if (!(await isAdminAuthenticated(request))) throw redirect("/admin/login");
}

export async function loginAdmin(password: string): Promise<Headers | null> {
  const expected = process.env.ADMIN_PASSWORD || "";
  if (!expected || !timingSafeEqual(password, expected)) return null;
  const headers = new Headers();
  headers.append("Set-Cookie", await adminCookie.serialize("ok"));
  return headers;
}

export async function logoutAdmin(): Promise<Headers> {
  const headers = new Headers();
  headers.append("Set-Cookie", await adminCookie.serialize("", { maxAge: 0 }));
  return headers;
}
