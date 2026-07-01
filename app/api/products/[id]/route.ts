// app/api/products/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/app/db";
import { products, productVariants, productAddons } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import { updateProductSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";
import { productFormSchema } from "@/lib/schemas/product.schema";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) return apiError("ID tidak valid", 400);

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) return apiError("Produk tidak ditemukan", 404);

    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, productId));

    const addons = await db
      .select()
      .from(productAddons)
      .where(eq(productAddons.productId, productId));

    return apiSuccess({ ...product, variants, addons });
  } catch (error) {
    console.error("[GET /api/products/[id]]", error);
    return apiError("Gagal mengambil produk", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) return apiError("ID tidak valid", 400);

    const body = await request.json();
    const parsed = productFormSchema.safeParse(body);
    if (!parsed.success) {
      console.error("Zod validation error:", parsed.error.flatten());
      return NextResponse.json(
        { success: false, error: JSON.stringify(parsed.error.flatten().fieldErrors) },
        { status: 422 }
      );
    }

    const [existing] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!existing) return apiError("Produk tidak ditemukan", 404);

    await db.update(products).set(parsed.data).where(eq(products.id, productId));

    const [updated] = await db
      .select()
      .from(products)
      .where(eq(products.id, productId));

    return apiSuccess(updated, "Produk berhasil diperbarui");
  } catch (error) {
    console.error("[PATCH /api/products/[id]]", error);
    return apiError("Gagal memperbarui produk", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) return apiError("ID tidak valid", 400);

    await db.delete(productVariants).where(eq(productVariants.productId, productId));
    await db.delete(productAddons).where(eq(productAddons.productId, productId));
    await db.delete(products).where(eq(products.id, productId));

    return apiSuccess(null, "Produk berhasil dihapus");
  } catch (error) {
    console.error("[DELETE /api/products/[id]]", error);
    return apiError("Gagal menghapus produk", 500);
  }
}