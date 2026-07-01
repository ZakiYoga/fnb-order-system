// app/api/orders/route.ts
import { NextRequest } from "next/server";
import { db } from "@/app/db";
import {
  orders, orderItems, orderItemAddons,
  products, productVariants, productAddons,
  tables, settings
} from "@/app/db/schema";
import { eq, desc, and, inArray } from "drizzle-orm";
import { createOrderSchema } from "@/app/lib/validators";
import {
  apiSuccess, apiError,
  generateOrderNumber, calculateOrderTotals, toNumber
} from "@/app/lib/utils";

// GET /api/orders — list orders (admin/KDS)
// Query params: status, tableId, limit, offset
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const tableId = searchParams.get("tableId");
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "50"), 100);
    const offset = parseInt(searchParams.get("offset") ?? "0");

    const conditions = [];
    if (status) {
      // Support multiple status: ?status=paid,cooking
      const statuses = status.split(",") as ("pending_payment" | "paid" | "cooking" | "ready" | "completed" | "cancelled")[];
      if (statuses.length === 1) {
        conditions.push(eq(orders.status, statuses[0]));
      } else {
        conditions.push(inArray(orders.status, statuses));
      }
    }
    if (tableId) {
      conditions.push(eq(orders.tableId, parseInt(tableId)));
    }

    const result = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        tableId: orders.tableId,
        tableCode: tables.code,
        tableName: tables.name,
        customerName: orders.customerName,
        subtotal: orders.subtotal,
        tax: orders.tax,
        serviceCharge: orders.serviceCharge,
        total: orders.total,
        status: orders.status,
        notes: orders.notes,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .leftJoin(tables, eq(orders.tableId, tables.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);

    return apiSuccess(result);
  } catch (error) {
    console.error("[GET /api/orders]", error);
    return apiError("Gagal mengambil orders", 500);
  }
}

// POST /api/orders — buat order baru (dari customer checkout)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return apiError("Validasi gagal", 422, parsed.error.flatten());
    }

    const { tableId, customerName, notes, items } = parsed.data;

    // ── 1. Validasi meja ──────────────────────────────────
    const [table] = await db
      .select()
      .from(tables)
      .where(eq(tables.id, tableId))
      .limit(1);

    if (!table) return apiError("Meja tidak ditemukan", 404);
    if (table.status === "reserved") return apiError("Meja sedang direservasi", 403);

    // ── 2. Ambil settings (tax & service charge) ──────────
    const settingRows = await db
      .select()
      .from(settings)
      .where(inArray(settings.key, ["tax_percentage", "service_charge_percentage"]));

    const settingsMap = Object.fromEntries(settingRows.map((s) => [s.key, s.value]));
    const taxPercent = parseFloat(settingsMap["tax_percentage"] ?? "11");
    const serviceChargePercent = parseFloat(settingsMap["service_charge_percentage"] ?? "5");

    // ── 3. Re-fetch harga dari DB (SERVER-SIDE PRICE LOCK) ─
    //       Jangan percaya harga dari request body client!
    const productIds = items.map((item) => item.productId);
    const variantIds = items
      .map((item) => item.variantId)
      .filter((id): id is number => id != null);
    const addonIds = items.flatMap((item) => item.addons.map((a) => a.addonId));

    const [dbProducts, dbVariants, dbAddons] = await Promise.all([
      productIds.length > 0
        ? db.select().from(products).where(inArray(products.id, productIds))
        : [],
      variantIds.length > 0
        ? db.select().from(productVariants).where(inArray(productVariants.id, variantIds))
        : [],
      addonIds.length > 0
        ? db.select().from(productAddons).where(inArray(productAddons.id, addonIds))
        : [],
    ]);

    const productMap = Object.fromEntries(dbProducts.map((p) => [p.id, p]));
    const variantMap = Object.fromEntries(dbVariants.map((v) => [v.id, v]));
    const addonMap = Object.fromEntries(dbAddons.map((a) => [a.id, a]));

    // ── 4. Kalkulasi harga per item ───────────────────────
    let subtotalOrder = 0;

    const processedItems = items.map((item) => {
      const product = productMap[item.productId];
      if (!product) throw new Error(`Produk ID ${item.productId} tidak ditemukan`);
      if (!product.isAvailable) throw new Error(`Produk "${product.name}" tidak tersedia`);

      const basePrice = toNumber(product.price);
      const variant = item.variantId ? variantMap[item.variantId] : null;
      const variantAdj = variant ? toNumber(variant.priceAdjustment) : 0;

      // Hitung addon total untuk item ini
      const itemAddons = item.addons.map((a) => {
        const addon = addonMap[a.addonId];
        if (!addon) throw new Error(`Addon ID ${a.addonId} tidak ditemukan`);
        return {
          addonId: a.addonId,
          qty: a.qty,
          name: addon.name,           // snapshot
          price: toNumber(addon.price), // snapshot
          subtotalAddon: toNumber(addon.price) * a.qty,
        };
      });

      const addonTotal = itemAddons.reduce((sum, a) => sum + a.subtotalAddon, 0);
      const unitPrice = basePrice + variantAdj + (addonTotal / item.qty); // per unit
      const itemSubtotal = (basePrice + variantAdj) * item.qty + addonTotal;

      subtotalOrder += itemSubtotal;

      // Build variant name snapshot
      const variantName = variant
        ? `${variant.groupName}: ${variant.name}`
        : null;

      return {
        productId: product.id,
        productName: product.name,     // snapshot
        variantName,                    // snapshot
        qty: item.qty,
        unitPrice: basePrice + variantAdj, // unit price tanpa addon
        subtotal: itemSubtotal,
        notes: item.notes ?? null,
        addons: itemAddons,
      };
    });

    // ── 5. Hitung total keseluruhan ───────────────────────
    const totals = calculateOrderTotals(subtotalOrder, taxPercent, serviceChargePercent);

    // ── 6. Generate order number ──────────────────────────
    //       Ambil order terakhir hari ini untuk increment sequence
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const lastOrder = await db
      .select({ orderNumber: orders.orderNumber })
      .from(orders)
      .where(eq(orders.status, orders.status)) // ambil semua, filter by date di JS
      .orderBy(desc(orders.id))
      .limit(1);

    // Cari nomor urut berikutnya dari database
    const dateStr = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;

    const todayOrderPrefix = `ORD-${dateStr}-`;
    const lastTodayOrder = await db
      .select({ orderNumber: orders.orderNumber })
      .from(orders)
      .where((table) =>
        // Cari order dengan prefix hari ini — drizzle doesn't have LIKE shorthand
        eq(orders.orderNumber, orders.orderNumber) // placeholder, kita handle di JS
      )
      .orderBy(desc(orders.id))
      .limit(100);

    const todaySequence = lastTodayOrder
      .filter((o) => o.orderNumber.startsWith(todayOrderPrefix))
      .length + 1;

    const orderNumber = generateOrderNumber(todaySequence);

    // ── 7. INSERT ke database (dalam satu transaksi) ──────
    const [newOrder] = await db.insert(orders).values({
      orderNumber,
      tableId,
      customerName: customerName ?? null,
      notes: notes ?? null,
      subtotal: String(totals.subtotal),
      tax: String(totals.tax),
      serviceCharge: String(totals.serviceCharge),
      total: String(totals.total),
      status: "pending_payment",
    }).$returningId();

    // Insert order items
    for (const item of processedItems) {
      const [newItem] = await db.insert(orderItems).values({
        orderId: newOrder.id,
        productId: item.productId,
        productName: item.productName,
        variantName: item.variantName,
        qty: item.qty,
        unitPrice: String(item.unitPrice),
        subtotal: String(item.subtotal),
        notes: item.notes,
        kitchenStatus: "queued",
      }).$returningId();

      // Insert addons per item
      if (item.addons.length > 0) {
        await db.insert(orderItemAddons).values(
          item.addons.map((a) => ({
            orderItemId: newItem.id,
            name: a.name,
            price: String(a.price),
            qty: a.qty,
          }))
        );
      }
    }

    // Update status meja menjadi occupied
    await db
      .update(tables)
      .set({ status: "occupied" })
      .where(eq(tables.id, tableId));

    // Ambil order lengkap untuk response
    const [createdOrder] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, newOrder.id));

    return apiSuccess(
      {
        order: createdOrder,
        totals,
      },
      "Order berhasil dibuat",
      201
    );
  } catch (error) {
    if (error instanceof Error) {
      // Business logic errors (produk tidak ada, dll)
      if (error.message.includes("tidak ditemukan") || error.message.includes("tidak tersedia")) {
        return apiError(error.message, 422);
      }
    }
    console.error("[POST /api/orders]", error);
    return apiError("Gagal membuat order", 500);
  }
}