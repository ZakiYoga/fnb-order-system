// app/api/auth/login/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { users } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/app/lib/validators";
import { setSession } from "@/app/lib/auth";
import { apiSuccess, apiError } from "@/app/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return apiError("Validasi gagal", 422, parsed.error.flatten());
    }

    const { email, password } = parsed.data;

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user) {
      return apiError("Email atau password salah", 401);
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return apiError("Email atau password salah", 401);
    }

    await setSession({
      sub: String(user.id),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return apiSuccess(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      "Login berhasil"
    );
  } catch (error) {
    console.error("[POST /api/auth/login]", error);
    return apiError("Gagal login", 500);
  }
}