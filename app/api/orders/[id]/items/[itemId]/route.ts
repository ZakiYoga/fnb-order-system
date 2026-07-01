// app/api/orders/[id]/items/[itemId]/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { orders, orderItems } from "@/app/db/schema";
import { eq, and } from "drizzle-orm";
import { updateKitchenStatusSchema } from "@/app/lib/validators";
import { apiSuccess, apiError } from "@/app/lib/utils";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; itemId: string }> }
) {
  try {
    const { id, itemId } = await params;
    const orderId = parseInt(id);
    const orderItemId = parseInt(itemId);
    if (isNaN(orderId) || isNaN(orderItemId)) return apiError("ID tidak valid", 400);

    const body = await request.json();
    const parsed = updateKitchenStatusSchema.safeParse(body);
    if (!parsed.success) return apiError("Validasi gagal", 422, parsed.error.flatten());

    // Pastikan item milik order ini
    const [item] = await db
      .select()
      .from(orderItems)
      .where(and(eq(orderItems.id, orderItemId), eq(orderItems.orderId, orderId)))
      .limit(1);

    if (!item) return apiError("Item tidak ditemukan", 404);

    // Validasi transisi kitchen status
    const kitchenTransitions: Record<string, string[]> = {
      queued: ["cooking"],
      cooking: ["ready"],
      ready: ["completed"],
      completed: [],
    };

    const { kitchenStatus } = parsed.data;
    const allowed = kitchenTransitions[item.kitchenStatus] ?? [];
    if (!allowed.includes(kitchenStatus)) {
      return apiError(
        `Tidak bisa mengubah dari "${item.kitchenStatus}" ke "${kitchenStatus}"`,
        422
      );
    }

    await db
      .update(orderItems)
      .set({ kitchenStatus })
      .where(eq(orderItems.id, orderItemId));

    // ── Cek apakah semua item sudah "ready" → auto update order ke ready ──
    if (kitchenStatus === "ready") {
      const allItems = await db
        .select({ kitchenStatus: orderItems.kitchenStatus })
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      const allReady = allItems.every(
        (i) => i.kitchenStatus === "ready" || i.kitchenStatus === "completed"
      );

      if (allReady) {
        // Semua item siap → otomatis update order status ke "ready"
        await db
          .update(orders)
          .set({ status: "ready" })
          .where(eq(orders.id, orderId));
      } else {
        // Ada item yang masih dimasak → order status "cooking"
        const anyStatus = await db
          .select({ status: orders.status })
          .from(orders)
          .where(eq(orders.id, orderId))
          .limit(1);

        if (anyStatus[0]?.status === "paid") {
          await db
            .update(orders)
            .set({ status: "cooking" })
            .where(eq(orders.id, orderId));
        }
      }
    }

    // Jika mulai memasak → order jadi "cooking"
    if (kitchenStatus === "cooking") {
      await db
        .update(orders)
        .set({ status: "cooking" })
        .where(and(eq(orders.id, orderId), eq(orders.status, "paid")));
    }

    const [updatedItem] = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.id, orderItemId));

    return apiSuccess(updatedItem, `Kitchen status diperbarui ke "${kitchenStatus}"`);
  } catch (error) {
    console.error("[PATCH /api/orders/[id]/items/[itemId]]", error);
    return apiError("Gagal memperbarui status item", 500);
  }
}