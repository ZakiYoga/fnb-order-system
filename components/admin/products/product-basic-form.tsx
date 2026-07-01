// components/admin/products/product-basic-form.tsx
"use client";

import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field";
import { useCategories } from "@/hooks/use-categories";
import type { ProductFormInput, ProductFormValues } from "@/lib/schemas/product.schema";

export function ProductBasicForm() {
  // useFormContext mengikat ke <FormProvider> dari parent — lihat Step 6/7
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ProductFormInput>();

  const { data: categories } = useCategories();

  return (
    <FieldGroup>
      <Field data-invalid={!!errors.name}>
        <FieldLabel htmlFor="name">Nama Produk</FieldLabel>
        <Input
          id="name"
          placeholder="contoh: Ayam Goreng Kremes"
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name && <FieldError>{errors.name.message as string}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.categoryId}>
        <FieldLabel htmlFor="categoryId">Kategori</FieldLabel>
        <Select
          value={watch("categoryId") ? String(watch("categoryId")) : undefined}
          onValueChange={(v) => setValue("categoryId", v as never)}
        >
          <SelectTrigger id="categoryId">
            <SelectValue placeholder="Pilih kategori" />
          </SelectTrigger>
          <SelectContent>
            {categories?.map((cat) => (
              <SelectItem key={cat.id} value={String(cat.id)}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.categoryId && <FieldError>{errors.categoryId.message as string}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.description}>
        <FieldLabel htmlFor="description">Deskripsi</FieldLabel>
        <Textarea
          id="description"
          placeholder="Deskripsi singkat produk..."
          rows={3}
          {...register("description")}
        />
        {errors.description && <FieldError>{errors.description.message as string}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.price}>
        <FieldLabel htmlFor="price">Harga (Rp)</FieldLabel>
        <Input
          id="price"
          placeholder="25000"
          aria-invalid={!!errors.price}
          {...register("price")}
        />
        <FieldDescription>Harga dasar tanpa varian atau addon.</FieldDescription>
        {errors.price && <FieldError>{errors.price.message as string}</FieldError>}
      </Field>

      <Field data-invalid={!!errors.imageUrl}>
        <FieldLabel htmlFor="imageUrl">URL Gambar</FieldLabel>
        <Input
          id="imageUrl"
          placeholder="https://..."
          aria-invalid={!!errors.imageUrl}
          {...register("imageUrl")}
        />
        <FieldDescription>Opsional. Tempel URL gambar produk.</FieldDescription>
        {errors.imageUrl && <FieldError>{errors.imageUrl.message as string}</FieldError>}
      </Field>

      <Field orientation="horizontal">
        <FieldLabel htmlFor="isAvailable">Produk Aktif</FieldLabel>
        <Switch
          id="isAvailable"
          checked={watch("isAvailable") as boolean}
          onCheckedChange={(v) => setValue("isAvailable", v as never)}
        />
      </Field>

      <Field orientation="horizontal">
        <FieldLabel htmlFor="isRecommended">Tandai Rekomendasi</FieldLabel>
        <Switch
          id="isRecommended"
          checked={watch("isRecommended") as boolean}
          onCheckedChange={(v) => setValue("isRecommended", v as never)}
        />
      </Field>

      <Field data-invalid={!!errors.sortOrder}>
        <FieldLabel htmlFor="sortOrder">Urutan Tampil</FieldLabel>
        <Input
          id="sortOrder"
          type="number"
          min={0}
          aria-invalid={!!errors.sortOrder}
          {...register("sortOrder")}
        />
        {errors.sortOrder && <FieldError>{errors.sortOrder.message as string}</FieldError>}
      </Field>
    </FieldGroup>
  );
}