// app/api/categories/[id]/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { categories, products } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import { updateCategorySchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryId = parseInt(id);
    if (isNaN(categoryId)) return apiError("ID tidak valid", 400);

    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (!category) return apiError("Kategori tidak ditemukan", 404);

    return apiSuccess(category);
  } catch (error) {
    console.error("[GET /api/categories/[id]]", error);
    return apiError("Gagal mengambil kategori", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryId = parseInt(id);
    if (isNaN(categoryId)) return apiError("ID tidak valid", 400);

    const body = await request.json();
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) return apiError("Validasi gagal", 422, parsed.error.flatten());

    const [existing] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (!existing) return apiError("Kategori tidak ditemukan", 404);

    await db
      .update(categories)
      .set(parsed.data)
      .where(eq(categories.id, categoryId));

    const [updated] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, categoryId));

    return apiSuccess(updated, "Kategori berhasil diperbarui");
  } catch (error) {
    console.error("[PATCH /api/categories/[id]]", error);
    return apiError("Gagal memperbarui kategori", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categoryId = parseInt(id);
    if (isNaN(categoryId)) return apiError("ID tidak valid", 400);

    const [existing] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);

    if (!existing) return apiError("Kategori tidak ditemukan", 404);

    // ── Cek dependency produk ──────────────────────────────
    const dependentProducts = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.categoryId, categoryId));

    if (dependentProducts.length > 0) {
      return apiError(
        `Kategori ini masih digunakan oleh ${dependentProducts.length} menu. Pindahkan atau hapus menu terlebih dahulu.`,
        409,
        { productCount: dependentProducts.length }
      );
    }

    await db.delete(categories).where(eq(categories.id, categoryId));

    return apiSuccess(null, "Kategori berhasil dihapus");
  } catch (error) {
    console.error("[DELETE /api/categories/[id]]", error);
    return apiError("Gagal menghapus kategori", 500);
  }
}