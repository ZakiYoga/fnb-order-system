// app/api/products/[id]/variants/[variantId]/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { productVariants } from "@/app/db/schema";
import { eq, and } from "drizzle-orm";
import { updateVariantSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  try {
    const { id, variantId } = await params;
    const productId = parseInt(id);
    const varId     = parseInt(variantId);
    if (isNaN(productId) || isNaN(varId)) return apiError("ID tidak valid", 400);

    const body = await request.json();
    const parsed = updateVariantSchema.safeParse(body);
    if (!parsed.success) return apiError("Validasi gagal", 422, parsed.error.flatten());

    const [existing] = await db
      .select()
      .from(productVariants)
      .where(and(eq(productVariants.id, varId), eq(productVariants.productId, productId)))
      .limit(1);

    if (!existing) return apiError("Varian tidak ditemukan", 404);

    // Jika di-set default, unset default lain dulu
    if (parsed.data.isDefault) {
      await db
        .update(productVariants)
        .set({ isDefault: false })
        .where(eq(productVariants.productId, productId));
    }

    await db
      .update(productVariants)
      .set(parsed.data)
      .where(eq(productVariants.id, varId));

    const [updated] = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, varId));

    return apiSuccess(updated, "Varian berhasil diperbarui");
  } catch (error) {
    console.error("[PATCH /api/products/[id]/variants/[variantId]]", error);
    return apiError("Gagal memperbarui varian", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  try {
    const { id, variantId } = await params;
    const productId = parseInt(id);
    const varId     = parseInt(variantId);
    if (isNaN(productId) || isNaN(varId)) return apiError("ID tidak valid", 400);

    const [existing] = await db
      .select()
      .from(productVariants)
      .where(and(eq(productVariants.id, varId), eq(productVariants.productId, productId)))
      .limit(1);

    if (!existing) return apiError("Varian tidak ditemukan", 404);

    await db.delete(productVariants).where(eq(productVariants.id, varId));

    return apiSuccess(null, "Varian berhasil dihapus");
  } catch (error) {
    console.error("[DELETE /api/products/[id]/variants/[variantId]]", error);
    return apiError("Gagal menghapus varian", 500);
  }
}