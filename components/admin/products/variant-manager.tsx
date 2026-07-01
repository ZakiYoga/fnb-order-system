// components/admin/products/variant-manager.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/admin/shared/confirm-dialog";
import { EmptyState } from "@/components/admin/shared/empty-state";

import {
  variantFormSchema,
  type VariantFormInput,
  type VariantFormValues,
} from "@/lib/schemas/product.schema";

// Tipe varian generik — dipakai untuk local state (create) maupun data dari API (edit)
export type LocalVariant = {
  id: number | string;     // number jika dari DB, string (temp-id) jika local belum tersimpan
  groupName: string;
  name: string;
  priceAdjustment: string;
  isDefault: boolean;
};

type VariantManagerProps = {
  variants: LocalVariant[];
  onAdd: (data: VariantFormValues) => void | Promise<void>;
  onDelete: (id: number | string) => void | Promise<void>;
  isLoading?: boolean;
};

export function VariantManager({ variants, onAdd, onDelete, isLoading }: VariantManagerProps) {
  const [dialogOpen, setDialogOpen]   = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LocalVariant | null>(null);

  const form = useForm<VariantFormInput, undefined, VariantFormValues>({
    resolver: zodResolver(variantFormSchema),
    defaultValues: { groupName: "", name: "", priceAdjustment: "0", isDefault: false },
  });

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = form;

  async function onSubmit(values: VariantFormValues) {
    await onAdd(values);
    reset({ groupName: values.groupName, name: "", priceAdjustment: "0", isDefault: false });
    setDialogOpen(false);
  }

  // Kelompokkan varian by groupName untuk tampilan yang rapi
  const grouped = variants.reduce<Record<string, LocalVariant[]>>((acc, v) => {
    (acc[v.groupName] ??= []).push(v);
    return acc;
  }, {});

  function formatAdjustment(value: string) {
    const num = parseFloat(value);
    if (num === 0) return "Gratis";
    const formatted = new Intl.NumberFormat("id-ID").format(Math.abs(num));
    return num > 0 ? `+Rp${formatted}` : `-Rp${formatted}`;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Varian Produk</h3>
          <p className="text-xs text-muted-foreground">
            Opsi pilihan seperti ukuran atau level kepedasan
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button type="button" size="sm" variant="outline">
              <Plus className="mr-2 h-3.5 w-3.5" />
              Tambah Varian
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Varian</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field data-invalid={!!errors.groupName}>
                  <FieldLabel htmlFor="v-group">Nama Grup</FieldLabel>
                  <Input
                    id="v-group"
                    placeholder="contoh: Level Pedas"
                    aria-invalid={!!errors.groupName}
                    {...register("groupName")}
                  />
                  {errors.groupName && <FieldError>{errors.groupName.message}</FieldError>}
                </Field>

                <Field data-invalid={!!errors.name}>
                  <FieldLabel htmlFor="v-name">Nama Opsi</FieldLabel>
                  <Input
                    id="v-name"
                    placeholder="contoh: Extra Pedas"
                    aria-invalid={!!errors.name}
                    {...register("name")}
                  />
                  {errors.name && <FieldError>{errors.name.message}</FieldError>}
                </Field>

                <Field data-invalid={!!errors.priceAdjustment}>
                  <FieldLabel htmlFor="v-price">Penyesuaian Harga (Rp)</FieldLabel>
                  <Input
                    id="v-price"
                    placeholder="0"
                    aria-invalid={!!errors.priceAdjustment}
                    {...register("priceAdjustment")}
                  />
                  {errors.priceAdjustment && <FieldError>{errors.priceAdjustment.message}</FieldError>}
                </Field>

                <Field orientation="horizontal">
                  <FieldLabel htmlFor="v-default">Jadikan default</FieldLabel>
                  <Switch
                    id="v-default"
                    checked={watch("isDefault")}
                    onCheckedChange={(v) => setValue("isDefault", v)}
                  />
                </Field>
              </FieldGroup>

              <DialogFooter className="mt-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Menyimpan..." : "Tambah"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {variants.length === 0 ? (
        <EmptyState
          icon={Star}
          title="Belum ada varian"
          description="Tambahkan varian jika produk ini punya opsi seperti ukuran atau level kepedasan. Opsional."
          className="py-8"
        />
      ) : (
        <div className="space-y-3">
          {Object.entries(grouped).map(([groupName, items]) => (
            <div key={groupName} className="rounded-lg border p-3">
              <div className="text-xs font-medium text-muted-foreground mb-2">{groupName}</div>
              <div className="flex flex-wrap gap-2">
                {items.map((variant) => (
                  <div
                    key={variant.id}
                    className="flex items-center gap-1.5 rounded-md border bg-muted/50 pl-2.5 pr-1 py-1"
                  >
                    {variant.isDefault && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
                    <span className="text-sm">{variant.name}</span>
                    <Badge variant="secondary" className="text-[10px] h-4 px-1 font-mono">
                      {formatAdjustment(variant.priceAdjustment)}
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 ml-1"
                      onClick={() => setDeleteTarget(variant)}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Hapus varian "${deleteTarget?.name}"?`}
        description="Order yang sudah ada tidak akan terpengaruh."
        onConfirm={async () => {
          if (!deleteTarget) return;
          await onDelete(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}