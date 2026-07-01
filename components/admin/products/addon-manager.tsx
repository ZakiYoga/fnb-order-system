// components/admin/products/addon-manager.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { ConfirmDialog } from "@/components/admin/shared/confirm-dialog";
import { EmptyState } from "@/components/admin/shared/empty-state";

import {
  addonFormSchema,
  type AddonFormInput,
  type AddonFormValues,
} from "@/lib/schemas/product.schema";

export type LocalAddon = {
  id: number | string;
  name: string;
  price: string;
  maxQty: number;
};

type AddonManagerProps = {
  addons: LocalAddon[];
  onAdd: (data: AddonFormValues) => void | Promise<void>;
  onDelete: (id: number | string) => void | Promise<void>;
  isLoading?: boolean;
};

export function AddonManager({ addons, onAdd, onDelete, isLoading }: AddonManagerProps) {
  const [dialogOpen, setDialogOpen]     = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LocalAddon | null>(null);

  const form = useForm<AddonFormInput, undefined, AddonFormValues>({
    resolver: zodResolver(addonFormSchema),
    defaultValues: { name: "", price: "0", maxQty: 1 },
  });

  const { register, handleSubmit, reset, formState: { errors } } = form;

  async function onSubmit(values: AddonFormValues) {
    await onAdd(values);
    reset({ name: "", price: "0", maxQty: 1 });
    setDialogOpen(false);
  }

  function formatPrice(value: string) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency", currency: "IDR", minimumFractionDigits: 0,
    }).format(parseFloat(value));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Add-on Produk</h3>
          <p className="text-xs text-muted-foreground">
            Tambahan opsional seperti extra topping
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button type="button" size="sm" variant="outline">
              <Plus className="mr-2 h-3.5 w-3.5" />
              Tambah Add-on
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tambah Add-on</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field data-invalid={!!errors.name}>
                  <FieldLabel htmlFor="a-name">Nama Add-on</FieldLabel>
                  <Input
                    id="a-name"
                    placeholder="contoh: Extra Telur"
                    aria-invalid={!!errors.name}
                    {...register("name")}
                  />
                  {errors.name && <FieldError>{errors.name.message}</FieldError>}
                </Field>

                <Field data-invalid={!!errors.price}>
                  <FieldLabel htmlFor="a-price">Harga (Rp)</FieldLabel>
                  <Input
                    id="a-price"
                    placeholder="5000"
                    aria-invalid={!!errors.price}
                    {...register("price")}
                  />
                  {errors.price && <FieldError>{errors.price.message}</FieldError>}
                </Field>

                <Field data-invalid={!!errors.maxQty}>
                  <FieldLabel htmlFor="a-maxqty">Maksimal Qty</FieldLabel>
                  <Input
                    id="a-maxqty"
                    type="number"
                    min={1}
                    max={10}
                    aria-invalid={!!errors.maxQty}
                    {...register("maxQty")}
                  />
                  {errors.maxQty && <FieldError>{errors.maxQty.message}</FieldError>}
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

      {addons.length === 0 ? (
        <EmptyState
          icon={PlusCircle}
          title="Belum ada add-on"
          description="Tambahkan add-on jika produk ini punya pilihan tambahan. Opsional."
          className="py-8"
        />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {addons.map((addon) => (
            <div
              key={addon.id}
              className="flex items-center justify-between rounded-lg border p-3"
            >
              <div>
                <div className="text-sm font-medium">{addon.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {formatPrice(addon.price)} · max {addon.maxQty}x
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setDeleteTarget(addon)}
              >
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Hapus add-on "${deleteTarget?.name}"?`}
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