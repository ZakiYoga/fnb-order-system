// app/api/products/[id]/addons/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { products, productAddons } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import { createAddonSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);
    if (isNaN(productId)) return apiError("ID tidak valid", 400);

    const addons = await db
      .select()
      .from(productAddons)
      .where(eq(productAddons.productId, productId))
      .orderBy(productAddons.id);

    return apiSuccess(addons);
  } catch (error) {
    console.error("[GET /api/products/[id]/addons]", error);
    return apiError("Gagal mengambil addon", 500);
  }
}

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
    const parsed = createAddonSchema.safeParse(body);
    if (!parsed.success) return apiError("Validasi gagal", 422, parsed.error.flatten());

    const [newAddon] = await db
      .insert(productAddons)
      .values({ ...parsed.data, productId })
      .$returningId();

    const [created] = await db
      .select()
      .from(productAddons)
      .where(eq(productAddons.id, newAddon.id));

    return apiSuccess(created, "Addon berhasil ditambahkan", 201);
  } catch (error) {
    console.error("[POST /api/products/[id]/addons]", error);
    return apiError("Gagal menambahkan addon", 500);
  }
}