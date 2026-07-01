// app/api/orders/[id]/status/route.ts
// Update status order level — dipakai admin & cashier
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { orders, orderItems, tables } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import { updateOrderStatusSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = parseInt(id);
    if (isNaN(orderId)) return apiError("ID tidak valid", 400);

    const body = await request.json();
    const parsed = updateOrderStatusSchema.safeParse(body);
    if (!parsed.success) return apiError("Validasi gagal", 422, parsed.error.flatten());

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!order) return apiError("Order tidak ditemukan", 404);

    const { status } = parsed.data;

    // ── Validasi transisi status ──────────────────────────
    const validTransitions: Record<string, string[]> = {
      pending_payment: ["cancelled"],           // hanya bisa cancel sebelum bayar
      paid: ["cooking", "cancelled"],
      cooking: ["ready", "cancelled"],
      ready: ["completed", "cancelled"],
      completed: [],                             // terminal — tidak bisa berubah
      cancelled: [],                             // terminal — tidak bisa berubah
    };

    const allowed = validTransitions[order.status] ?? [];
    if (!allowed.includes(status)) {
      return apiError(
        `Tidak bisa mengubah status dari "${order.status}" ke "${status}"`,
        422
      );
    }

    // ── Update order status ───────────────────────────────
    await db
      .update(orders)
      .set({ status })
      .where(eq(orders.id, orderId));

    // ── Side effects ──────────────────────────────────────

    // Ketika order paid → set semua item ke "queued" (siap masuk dapur)
    if (status === "paid") {
      await db
        .update(orderItems)
        .set({ kitchenStatus: "queued" })
        .where(eq(orderItems.orderId, orderId));
    }

    // Ketika order completed/cancelled → bebaskan meja
    if (status === "completed" || status === "cancelled") {
      await db
        .update(tables)
        .set({ status: "available" })
        .where(eq(tables.id, order.tableId));
    }

    const [updated] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId));

    return apiSuccess(updated, `Status order diperbarui ke "${status}"`);
  } catch (error) {
    console.error("[PATCH /api/orders/[id]/status]", error);
    return apiError("Gagal memperbarui status order", 500);
  }
}