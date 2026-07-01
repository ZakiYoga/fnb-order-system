// lib/schemas/product.schema.ts
import { z } from "zod";

export const productFormSchema = z.object({
  categoryId: z.coerce.number().int().positive("Pilih kategori"),
  name: z.string().min(1, "Nama produk wajib diisi").max(150, "Maksimal 150 karakter"),
  description: z.string().max(500, "Maksimal 500 karakter").optional().or(z.literal("")),
  price: z
    .string()
    .min(1, "Harga wajib diisi")
    .regex(/^\d+(\.\d{1,2})?$/, "Format harga tidak valid, contoh: 15000"),
  imageUrl: z.string().url("URL gambar tidak valid").optional().or(z.literal("")),
  isAvailable: z.boolean(),
  isRecommended: z.boolean(),
  sortOrder: z.coerce.number().int().min(0),
});

export type ProductFormInput  = z.input<typeof productFormSchema>;
export type ProductFormValues = z.output<typeof productFormSchema>;

export const variantFormSchema = z.object({
  groupName: z.string().min(1, "Nama grup wajib diisi").max(100, "Maksimal 100 karakter"),
  name: z.string().min(1, "Nama opsi wajib diisi").max(100, "Maksimal 100 karakter"),
  priceAdjustment: z
    .string()
    .regex(/^-?\d+(\.\d{1,2})?$/, "Format tidak valid, contoh: 5000 atau -2000"),
  isDefault: z.boolean(),
});

export type VariantFormInput  = z.input<typeof variantFormSchema>;
export type VariantFormValues = z.output<typeof variantFormSchema>;

export const addonFormSchema = z.object({
  name: z.string().min(1, "Nama addon wajib diisi").max(100, "Maksimal 100 karakter"),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Format tidak valid, contoh: 5000"),
  maxQty: z.coerce.number().int().min(1, "Minimal 1").max(10, "Maksimal 10"),
});

export type AddonFormInput  = z.input<typeof addonFormSchema>;
export type AddonFormValues = z.output<typeof addonFormSchema>;