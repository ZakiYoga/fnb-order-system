// app/api/tables/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { tables } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import { createTableSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";
import { requireCashierOrAdmin } from "@/app/lib/auth";

// GET /api/tables — ambil semua meja
export async function GET() {
  try {
    const allTables = await db
      .select()
      .from(tables)
      .orderBy(tables.code);

    return apiSuccess(allTables);
  } catch (error) {
    console.error("[GET /api/tables]", error);
    return apiError("Gagal mengambil data meja", 500);
  }
}

// POST /api/tables — buat meja baru (admin only)
export async function POST(request: NextRequest) {
  try {
    await requireCashierOrAdmin();

    const body = await request.json();
    const parsed = createTableSchema.safeParse(body);

    if (!parsed.success) {
      return apiError("Validasi gagal", 422, parsed.error.flatten());
    }

    // Cek duplikat kode
    const existing = await db
      .select({ id: tables.id })
      .from(tables)
      .where(eq(tables.code, parsed.data.code))
      .limit(1);

    if (existing.length > 0) {
      return apiError(`Kode meja "${parsed.data.code}" sudah dipakai`, 409);
    }

    const [newTable] = await db
      .insert(tables)
      .values(parsed.data)
      .$returningId();

    const [created] = await db
      .select()
      .from(tables)
      .where(eq(tables.id, newTable.id));

    return apiSuccess(created, "Meja berhasil dibuat", 201);
  } catch (error) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return apiError("Tidak terautentikasi", 401);
    }
    console.error("[POST /api/tables]", error);
    return apiError("Gagal membuat meja", 500);
  }
}