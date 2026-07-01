// app/api/products/[id]/variants/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { products, productVariants } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import { createVariantSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

// GET /api/products/[id]/variants — list varian milik produk
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) return apiError("ID tidak valid", 400);

    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, productId))
      .orderBy(productVariants.groupName, productVariants.id);

    return apiSuccess(variants);
  } catch (error) {
    console.error("[GET /api/products/[id]/variants]", error);
    return apiError("Gagal mengambil varian", 500);
  }
}

// POST /api/products/[id]/variants — tambah varian baru
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) return apiError("ID tidak valid", 400);

    const [product] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) return apiError("Produk tidak ditemukan", 404);

    const body = await request.json();
    const parsed = createVariantSchema.safeParse(body);
    if (!parsed.success) return apiError("Validasi gagal", 422, parsed.error.flatten());

    // Jika varian baru di-set sebagai default, unset default lain di grup yang sama
    if (parsed.data.isDefault) {
      await db
        .update(productVariants)
        .set({ isDefault: false })
        .where(eq(productVariants.productId, productId));
    }

    const [newVariant] = await db
      .insert(productVariants)
      .values({ ...parsed.data, productId })
      .$returningId();

    const [created] = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.id, newVariant.id));

    return apiSuccess(created, "Varian berhasil ditambahkan", 201);
  } catch (error) {
    console.error("[POST /api/products/[id]/variants]", error);
    return apiError("Gagal menambahkan varian", 500);
  }
}