// app/lib/utils.ts
// Helper functions untuk business logic

/**
 * Generate order number dengan format ORD-YYYYMMDD-XXX
 * Contoh: ORD-20240615-001
 */
export function generateOrderNumber(sequence: number): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const seq = String(sequence).padStart(3, "0");
  return `ORD-${y}${m}${d}-${seq}`;
}

/**
 * Ambil sequence terakhir dari order number hari ini untuk auto-increment
 * Dipanggil dari DB untuk tahu nomor urut berikutnya
 */
export function parseOrderSequence(orderNumber: string): number {
  const parts = orderNumber.split("-");
  return parseInt(parts[parts.length - 1], 10);
}

/**
 * Hitung subtotal, tax, service charge, dan total dari subtotal items
 */
export function calculateOrderTotals(
  subtotal: number,
  taxPercent: number = 11,
  serviceChargePercent: number = 5
): {
  subtotal: number;
  tax: number;
  serviceCharge: number;
  total: number;
} {
  const tax = Math.round(subtotal * (taxPercent / 100));
  const serviceCharge = Math.round(subtotal * (serviceChargePercent / 100));
  const total = subtotal + tax + serviceCharge;
  return { subtotal, tax, serviceCharge, total };
}

/**
 * Format angka ke format Rupiah
 */
export function formatRupiah(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(num);
}

/**
 * Standard API response helpers
 */
export function apiSuccess<T>(data: T, message?: string, status = 200) {
  return Response.json({ success: true, data, message }, { status });
}

export function apiError(error: string, status = 400, details?: unknown) {
  return Response.json({ success: false, error, details }, { status });
}

/**
 * Parse angka dari string decimal (Drizzle kembalikan decimal sebagai string)
 */
export function toNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  return typeof value === "number" ? value : parseFloat(value) || 0;
}