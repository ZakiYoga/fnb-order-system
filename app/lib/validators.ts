// app/lib/validators.ts
// Zod schemas untuk validasi request body di semua API route

import { z } from "zod";

// ── Auth ──────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z.email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

// ── Tables ───────────────────────────────────────────────
export const createTableSchema = z.object({
  code: z.string().min(1).max(10).regex(/^[A-Z0-9]+$/, "Kode meja hanya boleh huruf kapital dan angka"),
  name: z.string().min(1).max(50),
  capacity: z.number().int().min(1).max(50).default(4),
});

export const updateTableSchema = createTableSchema.partial().extend({
  status: z.enum(["available", "occupied", "reserved"]).optional(),
});

// ── Categories ────────────────────────────────────────────
export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  sortOrder: z.number().int().min(0).default(0),
});

export const updateCategorySchema = createCategorySchema.partial();

// ── Products ──────────────────────────────────────────────
export const createProductSchema = z.object({
  categoryId: z.number().int().positive(),
  name: z.string().min(1).max(150),
  description: z.string().max(500).nullable().optional(),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Format harga tidak valid"),
  imageUrl: z.string().url("URL gambar tidak valid").nullable().optional(),
  isAvailable: z.boolean().default(true),
  isRecommended: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

export const updateProductSchema = createProductSchema.partial();

// ── Product Variants ──────────────────────────────────────
export const createVariantSchema = z.object({
  groupName: z.string().min(1).max(100),
  name: z.string().min(1).max(100),
  priceAdjustment: z.string().regex(/^-?\d+(\.\d{1,2})?$/).default("0"),
  isDefault: z.boolean().default(false),
});

// ── Product Addons ────────────────────────────────────────
export const createAddonSchema = z.object({
  name: z.string().min(1).max(100),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/).default("0"),
  maxQty: z.number().int().min(1).max(10).default(1),
});

// ── Orders ────────────────────────────────────────────────
export const createOrderSchema = z.object({
  tableId: z.number().int().positive("tableId harus diisi"),
  customerName: z.string().max(100).nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
  items: z.array(
    z.object({
      productId: z.number().int().positive(),
      variantId: z.number().int().positive().nullable().optional(),
      qty: z.number().int().min(1).max(50),
      notes: z.string().max(200).nullable().optional(),
      addons: z.array(
        z.object({
          addonId: z.number().int().positive(),
          qty: z.number().int().min(1).max(10),
        })
      ).default([]),
    })
  ).min(1, "Order harus memiliki minimal 1 item"),
});

// ── Order Status Update (admin/cashier) ───────────────────
export const updateOrderStatusSchema = z.object({
  status: z.enum(["pending_payment", "paid", "cooking", "ready", "completed", "cancelled"]),
});

// ── Kitchen Item Status Update ────────────────────────────
export const updateKitchenStatusSchema = z.object({
  kitchenStatus: z.enum(["queued", "cooking", "ready", "completed"]),
});

// ── Settings ──────────────────────────────────────────────
export const updateSettingSchema = z.object({
  value: z.string().min(0),
});

// ── Users ────────────────────────────────────────────────
export const createUserSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  role: z.enum(["admin", "kitchen", "cashier"]).default("cashier"),
});

export const updateUserSchema = createUserSchema.partial().omit({ password: true }).extend({
  password: z.string().min(8).optional(),
});

// Type exports (untuk dipakai di komponen/route)
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type UpdateKitchenStatusInput = z.infer<typeof updateKitchenStatusSchema>;

export const updateVariantSchema = createVariantSchema.partial();
export const updateAddonSchema = createAddonSchema.partial();