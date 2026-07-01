// app/api/categories/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { categories } from "@/app/db/schema";
import { eq, asc } from "drizzle-orm";
import { createCategorySchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

// GET /api/categories — publik (untuk customer browse menu)
export async function GET() {
  try {
    const allCategories = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name));

    return apiSuccess(allCategories);
  } catch (error) {
    console.error("[GET /api/categories]", error);
    return apiError("Gagal mengambil kategori", 500);
  }
}

// POST /api/categories — admin only
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createCategorySchema.safeParse(body);

    if (!parsed.success) {
      return apiError("Validasi gagal", 422, parsed.error.flatten());
    }

    // Cek duplikat slug
    const existing = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, parsed.data.slug))
      .limit(1);

    if (existing.length > 0) {
      return apiError(`Slug "${parsed.data.slug}" sudah dipakai`, 409);
    }

    const [newCat] = await db
      .insert(categories)
      .values(parsed.data)
      .$returningId();

    const [created] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, newCat.id));

    return apiSuccess(created, "Kategori berhasil dibuat", 201);
  } catch (error) {
    console.error("[POST /api/categories]", error);
    return apiError("Gagal membuat kategori", 500);
  }
}