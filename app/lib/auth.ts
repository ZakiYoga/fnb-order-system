// app/lib/auth.ts
// JWT helper menggunakan jose (bukan NextAuth)

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { JwtPayload, AuthSession } from "@/app/types";

const JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "fallback-secret-ganti-ini"
);

const COOKIE_NAME = "fnb_session";
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 60 * 60 * 8, // 8 jam
  path: "/",
};

// ── Sign (buat token) ─────────────────────────────────────
export async function signToken(payload: Omit<JwtPayload, "iat" | "exp">): Promise<string> {
  return new SignJWT(payload as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(JWT_SECRET);
}

// ── Verify (verifikasi token) ─────────────────────────────
export async function verifyToken(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JwtPayload;
  } catch {
    return null;
  }
}

// ── Set cookie session ────────────────────────────────────
export async function setSession(session: Omit<JwtPayload, "iat" | "exp">): Promise<void> {
  const token = await signToken(session);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, COOKIE_OPTIONS);
}

// ── Get session dari cookie ───────────────────────────────
export async function getSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifyToken(token);
  if (!payload) return null;

  return {
    sub: payload.sub,
    email: payload.email,
    name: payload.name,
    role: payload.role,
  };
}

// ── Clear session (logout) ────────────────────────────────
export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// ── Get token dari header Authorization (untuk API routes) ─
export function extractBearerToken(authHeader: string | null): string | null {
  if (!authHeader?.startsWith("Bearer ")) return null;
  return authHeader.slice(7);
}

// ── Require session (throw jika tidak ada) ────────────────
export async function requireSession(): Promise<AuthSession> {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

// ── Require admin role ────────────────────────────────────
export async function requireAdmin(): Promise<AuthSession> {
  const session = await requireSession();
  if (session.role !== "admin") throw new Error("Forbidden: Admin only");
  return session;
}

// ── Require admin atau cashier ────────────────────────────
export async function requireCashierOrAdmin(): Promise<AuthSession> {
  const session = await requireSession();
  if (!["admin", "cashier"].includes(session.role)) {
    throw new Error("Forbidden: Admin or Cashier only");
  }
  return session;
}

// ── Require kitchen staff ─────────────────────────────────
export async function requireKitchen(): Promise<AuthSession> {
  const session = await requireSession();
  if (!["admin", "kitchen"].includes(session.role)) {
    throw new Error("Forbidden: Kitchen staff only");
  }
  return session;
}