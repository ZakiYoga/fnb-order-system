// lib/schemas/table.schema.ts
import { z } from "zod";

export const tableFormSchema = z.object({
  code: z
    .string()
    .min(1, "Kode meja wajib diisi")
    .max(10, "Maksimal 10 karakter")
    .regex(/^[A-Z0-9]+$/, "Kode hanya boleh huruf kapital dan angka"),
  name: z.string().min(1, "Nama meja wajib diisi").max(50, "Maksimal 50 karakter"),
  capacity: z.coerce.number().int().min(1, "Kapasitas minimal 1").max(50, "Kapasitas maksimal 50"),
});

export type TableFormInput  = z.input<typeof tableFormSchema>;
export type TableFormValues = z.output<typeof tableFormSchema>;