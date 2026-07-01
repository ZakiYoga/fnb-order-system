// app/api/products/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { products, categories } from "@/app/db/schema";
import { eq, asc, like, and } from "drizzle-orm";
import { createProductSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

// GET /api/products — dengan filter opsional
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search");

    const query = db
      .select({
        id: products.id,
        categoryId: products.categoryId,
        categoryName: categories.name,
        name: products.name,
        description: products.description,
        price: products.price,
        imageUrl: products.imageUrl,
        isAvailable: products.isAvailable,
        isRecommended: products.isRecommended,
        sortOrder: products.sortOrder,
        createdAt: products.createdAt,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id));

    const conditions = [];
    if (categoryId) {
      conditions.push(eq(products.categoryId, parseInt(categoryId)));
    }
    if (search) {
      conditions.push(like(products.name, `%${search}%`));
    }

    const result = conditions.length > 0
      ? await query.where(and(...conditions)).orderBy(asc(products.sortOrder))
      : await query.orderBy(asc(products.sortOrder));

    return apiSuccess(result);
  } catch (error) {
    console.error("[GET /api/products]", error);
    return apiError("Gagal mengambil produk", 500);
  }
}

// POST /api/products — buat produk baru
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) return apiError("Validasi gagal", 422, parsed.error.flatten());

    // Verifikasi kategori ada
    const [cat] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, parsed.data.categoryId))
      .limit(1);

    if (!cat) return apiError("Kategori tidak ditemukan", 404);

    const [newProd] = await db
      .insert(products)
      .values(parsed.data)
      .$returningId();

    const [created] = await db
      .select()
      .from(products)
      .where(eq(products.id, newProd.id));

    return apiSuccess(created, "Produk berhasil dibuat", 201);
  } catch (error) {
    console.error("[POST /api/products]", error);
    return apiError("Gagal membuat produk", 500);
  }
}