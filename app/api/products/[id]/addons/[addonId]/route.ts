// app/api/products/[id]/addons/[addonId]/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { productAddons } from "@/app/db/schema";
import { eq, and } from "drizzle-orm";
import { updateAddonSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; addonId: string }> }
) {
  try {
    const { id, addonId } = await params;
    const productId = parseInt(id);
    const adnId      = parseInt(addonId);
    if (isNaN(productId) || isNaN(adnId)) return apiError("ID tidak valid", 400);

    const body = await request.json();
    const parsed = updateAddonSchema.safeParse(body);
    if (!parsed.success) return apiError("Validasi gagal", 422, parsed.error.flatten());

    const [existing] = await db
      .select()
      .from(productAddons)
      .where(and(eq(productAddons.id, adnId), eq(productAddons.productId, productId)))
      .limit(1);

    if (!existing) return apiError("Addon tidak ditemukan", 404);

    await db.update(productAddons).set(parsed.data).where(eq(productAddons.id, adnId));

    const [updated] = await db
      .select()
      .from(productAddons)
      .where(eq(productAddons.id, adnId));

    return apiSuccess(updated, "Addon berhasil diperbarui");
  } catch (error) {
    console.error("[PATCH /api/products/[id]/addons/[addonId]]", error);
    return apiError("Gagal memperbarui addon", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; addonId: string }> }
) {
  try {
    const { id, addonId } = await params;
    const productId = parseInt(id);
    const adnId      = parseInt(addonId);
    if (isNaN(productId) || isNaN(adnId)) return apiError("ID tidak valid", 400);

    const [existing] = await db
      .select()
      .from(productAddons)
      .where(and(eq(productAddons.id, adnId), eq(productAddons.productId, productId)))
      .limit(1);

    if (!existing) return apiError("Addon tidak ditemukan", 404);

    await db.delete(productAddons).where(eq(productAddons.id, adnId));

    return apiSuccess(null, "Addon berhasil dihapus");
  } catch (error) {
    console.error("[DELETE /api/products/[id]/addons/[addonId]]", error);
    return apiError("Gagal menghapus addon", 500);
  }
}