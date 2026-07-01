// app/api/orders/[id]/pay/route.ts
// Endpoint khusus untuk konfirmasi pembayaran manual (cash)
// Payment gateway (Midtrans/Xendit) akan pakai /api/payments/webhook
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import { orders, orderItems, payments } from "@/app/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { apiSuccess, apiError } from "@/app/lib/utils";

const paySchema = z.object({
  method: z.enum(["cash", "qris", "va_bank", "credit_card"]).default("cash"),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = parseInt(id);
    if (isNaN(orderId)) return apiError("ID tidak valid", 400);

    const body = await request.json().catch(() => ({}));
    const parsed = paySchema.safeParse(body);
    if (!parsed.success) return apiError("Validasi gagal", 422, parsed.error.flatten());

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (!order) return apiError("Order tidak ditemukan", 404);

    if (order.status !== "pending_payment") {
      return apiError(
        `Order sudah berstatus "${order.status}", tidak bisa dibayar ulang`,
        422
      );
    }

    // Insert payment record
    await db.insert(payments).values({
      orderId,
      method: parsed.data.method,
      provider: "manual",
      amount: order.total,
      status: "success",
      paidAt: new Date(),
    });

    // Update order status ke paid
    await db
      .update(orders)
      .set({ status: "paid" })
      .where(eq(orders.id, orderId));

    // Set semua item ke queued (siap masuk dapur)
    await db
      .update(orderItems)
      .set({ kitchenStatus: "queued" })
      .where(eq(orderItems.orderId, orderId));

    const [updated] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId));

    return apiSuccess(updated, "Pembayaran berhasil dikonfirmasi");
  } catch (error) {
    console.error("[POST /api/orders/[id]/pay]", error);
    return apiError("Gagal mengkonfirmasi pembayaran", 500);
  }
}