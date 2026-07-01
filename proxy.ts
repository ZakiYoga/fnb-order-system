// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "fallback-secret-ganti-ini"
);

// Route yang butuh autentikasi
const PROTECTED_ROUTES = ["/admin", "/kds"];

// Route yang hanya bisa diakses jika BELUM login
const AUTH_ROUTES = ["/login"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Cek apakah ini adalah protected route
  const isProtected = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Cek apakah ini adalah auth route (login page)
  const isAuthRoute = AUTH_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Ambil token dari cookie
  const token = request.cookies.get("fnb_session")?.value;

  // ── Verifikasi token ──────────────────────────────────
  let payload: { role?: string; sub?: string } | null = null;
  if (token) {
    try {
      const verified = await jwtVerify(token, JWT_SECRET);
      payload = verified.payload as { role : string, sub: string };
    } catch {
      // Token invalid/expired — anggap tidak ada session
      payload = null;
    }
  }

  const isAuthenticated = payload !== null;

  // ── Logic proteksi ────────────────────────────────────

  // Jika mengakses protected route tanpa login → redirect ke login
  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Jika sudah login dan mencoba akses login page → redirect ke dashboard
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  // ── Role-based access ─────────────────────────────────

  // KDS: hanya untuk kitchen dan admin
  if (pathname.startsWith("/kds") && isAuthenticated) {
    const role = payload?.role;
    if (role !== "kitchen" && role !== "admin") {
      return NextResponse.redirect(new URL("/login?error=forbidden", request.url));
    }
  }

  // Admin routes: hanya untuk admin
  if (pathname.startsWith("/admin") && isAuthenticated) {
    const role = payload?.role;
    if (role !== "admin" && role !== "cashier") {
      // Kitchen staff tidak bisa masuk admin
      return NextResponse.redirect(new URL("/kds", request.url));
    }
  }

  return NextResponse.next();
}

// Tentukan route mana yang dijalankan middleware
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public|images|api).*)",
  ],
};