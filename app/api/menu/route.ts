// app/api/menu/route.ts
// PUBLIC endpoint — customer browse menu dengan semua relasi
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { categories, products, productVariants, productAddons } from "@/app/db/schema";
import { eq, asc, and } from "drizzle-orm";
import { apiSuccess, apiError } from "@/app/lib/utils";
import type { CategoryWithProducts } from "@/app/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categorySlug = searchParams.get("category"); // optional filter

    // Ambil semua kategori
    const allCategories = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder));

    // Ambil semua produk yang available
    const productQuery = db
      .select()
      .from(products)
      .where(eq(products.isAvailable, true))
      .orderBy(asc(products.sortOrder));

    const allProducts = await productQuery;

    // Ambil semua variants
    const allVariants = await db
      .select()
      .from(productVariants)
      .orderBy(asc(productVariants.id));

    // Ambil semua addons
    const allAddons = await db
      .select()
      .from(productAddons)
      .orderBy(asc(productAddons.id));

    // Gabungkan data secara manual (lebih efisien dari N+1 queries)
    const result: CategoryWithProducts[] = allCategories
      .filter((cat) => !categorySlug || cat.slug === categorySlug)
      .map((cat) => ({
        ...cat,
        products: allProducts
          .filter((p) => p.categoryId === cat.id)
          .map((p) => ({
            ...p,
            variants: allVariants.filter((v) => v.productId === p.id),
            addons: allAddons.filter((a) => a.productId === p.id),
          })),
      }))
      // Hanya tampilkan kategori yang punya produk
      .filter((cat) => cat.products.length > 0);

    return apiSuccess(result);
  } catch (error) {
    console.error("[GET /api/menu]", error);
    return apiError("Gagal mengambil menu", 500);
  }
}