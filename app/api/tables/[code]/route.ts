// app/api/tables/[code]/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { tables, orders } from "@/app/db/schema";
import { eq, and } from "drizzle-orm";
import { updateTableSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

// GET /api/tables/[code] — validasi meja saat customer scan QR
// Ini PUBLIC (tidak butuh auth) — customer perlu akses ini
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const [table] = await db
      .select()
      .from(tables)
      .where(eq(tables.code, code.toUpperCase()))
      .limit(1);

    if (!table) {
      return apiError("Meja tidak ditemukan", 404);
    }

    if (table.status === "reserved") {
      return apiError("Meja ini sedang direservasi", 403);
    }

    // Cek apakah ada order aktif di meja ini
    const activeOrder = await db
      .select({ id: orders.id, orderNumber: orders.orderNumber, status: orders.status })
      .from(orders)
      .where(
        and(
          eq(orders.tableId, table.id),
          // Order yang masih aktif (belum completed/cancelled)
          // Kita return ini agar customer bisa lanjut order yang sama
        )
      )
      .orderBy(orders.createdAt)
      .limit(1);

    return apiSuccess({
      table,
      activeOrder: activeOrder[0] ?? null,
    });
  } catch (error) {
    console.error("[GET /api/tables/[code]]", error);
    return apiError("Gagal memvalidasi meja", 500);
  }
}

// PATCH /api/tables/[code] — update status meja (admin/cashier)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const body = await request.json();
    const parsed = updateTableSchema.safeParse(body);

    if (!parsed.success) {
      return apiError("Validasi gagal", 422, parsed.error.flatten());
    }

    const [table] = await db
      .select()
      .from(tables)
      .where(eq(tables.code, code.toUpperCase()))
      .limit(1);

    if (!table) {
      return apiError("Meja tidak ditemukan", 404);
    }

    await db
      .update(tables)
      .set(parsed.data)
      .where(eq(tables.id, table.id));

    const [updated] = await db
      .select()
      .from(tables)
      .where(eq(tables.id, table.id));

    return apiSuccess(updated, "Status meja diperbarui");
  } catch (error) {
    console.error("[PATCH /api/tables/[code]]", error);
    return apiError("Gagal memperbarui meja", 500);
  }
}

// DELETE /api/tables/[code] — hapus meja (admin only)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const [table] = await db
      .select()
      .from(tables)
      .where(eq(tables.code, code.toUpperCase()))
      .limit(1);

    if (!table) {
      return apiError("Meja tidak ditemukan", 404);
    }

    // Cek apakah ada order yang sedang aktif
    const activeOrders = await db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          eq(orders.tableId, table.id),
          // Tidak bisa hapus meja yang ada order aktif
        )
      )
      .limit(1);

    if (activeOrders.length > 0) {
      return apiError("Tidak bisa menghapus meja yang memiliki order aktif", 409);
    }

    await db.delete(tables).where(eq(tables.id, table.id));

    return apiSuccess(null, "Meja berhasil dihapus");
  } catch (error) {
    console.error("[DELETE /api/tables/[code]]", error);
    return apiError("Gagal menghapus meja", 500);
  }
}