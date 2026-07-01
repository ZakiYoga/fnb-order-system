// app/api/orders/[id]/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { orders, orderItems, orderItemAddons, tables } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import { apiSuccess, apiError } from "@/app/lib/utils";

// GET /api/orders/[id] — detail order lengkap dengan items
// Dipanggil oleh: customer status page, admin, KDS
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = parseInt(id);
    if (isNaN(orderId)) return apiError("ID tidak valid", 400);

    const [order] = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        tableId: orders.tableId,
        tableCode: tables.code,
        tableName: tables.name,
        customerName: orders.customerName,
        notes: orders.notes,
        subtotal: orders.subtotal,
        tax: orders.tax,
        serviceCharge: orders.serviceCharge,
        total: orders.total,
        status: orders.status,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .leftJoin(tables, eq(orders.tableId, tables.id))
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!order) return apiError("Order tidak ditemukan", 404);

    // Ambil items
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId));

    // Ambil addons per item
    const itemsWithAddons = await Promise.all(
      items.map(async (item) => {
        const addons = await db
          .select()
          .from(orderItemAddons)
          .where(eq(orderItemAddons.orderItemId, item.id));
        return { ...item, addons };
      })
    );

    return apiSuccess({ ...order, items: itemsWithAddons });
  } catch (error) {
    console.error("[GET /api/orders/[id]]", error);
    return apiError("Gagal mengambil order", 500);
  }
}