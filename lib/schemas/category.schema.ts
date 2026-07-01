// lib/schemas/category.schema.ts
import { z } from "zod";

export const categoryFormSchema = z.object({
  name: z
    .string()
    .min(1, "Nama kategori wajib diisi")
    .max(100, "Maksimal 100 karakter"),
  slug: z
    .string()
    .min(1, "Slug wajib diisi")
    .max(100, "Maksimal 100 karakter")
    .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung"),
  sortOrder: z.coerce
    .number()
    .int()
    .min(0, "Urutan tidak boleh negatif"),
});

// Tipe SEBELUM coerce (dipakai untuk defaultValues & useForm input generic)
export type CategoryFormInput = z.input<typeof categoryFormSchema>;

// Tipe SETELAH coerce/parse (dipakai saat submit/dikirim ke API)
export type CategoryFormValues = z.output<typeof categoryFormSchema>;