// app/(admin)/admin/menu/new/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/page-header";
import { DynamicBreadcrumb } from "@/components/breadcrumb/dynamic-breadcrumb";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProductBasicForm } from "@/components/admin/products/product-basic-form";
import { VariantManager, type LocalVariant } from "@/components/admin/products/variant-manager";
import { AddonManager, type LocalAddon } from "@/components/admin/products/addon-manager";

import { useCreateProduct } from "@/hooks/use-products";
import { apiClient } from "@/lib/api-client";
import {
  productFormSchema,
  type ProductFormInput,
  type ProductFormValues,
} from "@/lib/schemas/product.schema";

let tempIdCounter = 0;
function tempId() { return `temp-${++tempIdCounter}`; }

export default function NewProductPage() {
  const router = useRouter();
  const [localVariants, setLocalVariants] = useState<LocalVariant[]>([]);
  const [localAddons, setLocalAddons]     = useState<LocalAddon[]>([]);
  const [isSaving, setIsSaving]           = useState(false);

  const createProduct = useCreateProduct();

  const methods = useForm<ProductFormInput, undefined, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      categoryId: undefined,
      name: "",
      description: "",
      price: "",
      imageUrl: "",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 0,
    },
  });

  async function onSubmit(values: ProductFormValues) {
    setIsSaving(true);
    try {
      // 1. Buat produk dulu
      const product = await createProduct.mutateAsync(values);

      // 2. Submit semua varian lokal ke API
      for (const v of localVariants) {
        await apiClient.post(`/api/products/${product.id}/variants`, {
          groupName: v.groupName,
          name: v.name,
          priceAdjustment: v.priceAdjustment,
          isDefault: v.isDefault,
        });
      }

      // 3. Submit semua addon lokal ke API
      for (const a of localAddons) {
        await apiClient.post(`/api/products/${product.id}/addons`, {
          name: a.name,
          price: a.price,
          maxQty: a.maxQty,
        });
      }

      toast.success("Produk berhasil dibuat lengkap dengan varian & addon");
      router.push("/admin/menu");
    } catch {
      toast.error("Produk dibuat, tapi ada varian/addon yang gagal disimpan");
      router.push("/admin/menu");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <DynamicBreadcrumb
        items={[
          { label: "Produk", href: "/admin/menu" },
          { label: "Tambah Produk" },
        ]}
      />

      <PageHeader title="Tambah Produk" description="Buat menu baru lengkap dengan varian dan add-on">
        <Button variant="outline" size="sm" onClick={() => router.push("/admin/menu")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali
        </Button>
      </PageHeader>

      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs defaultValue="basic">
            <TabsList>
              <TabsTrigger value="basic">Info Dasar</TabsTrigger>
              <TabsTrigger value="variants">
                Varian {localVariants.length > 0 && `(${localVariants.length})`}
              </TabsTrigger>
              <TabsTrigger value="addons">
                Add-on {localAddons.length > 0 && `(${localAddons.length})`}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="mt-6">
              <div className="rounded-xl border bg-card p-6 max-w-xl">
                <ProductBasicForm />
              </div>
            </TabsContent>

            <TabsContent value="variants" className="mt-6">
              <div className="rounded-xl border bg-card p-6">
                <VariantManager
                  variants={localVariants}
                  onAdd={(data) => {
                    setLocalVariants((prev) => [
                      ...prev,
                      { ...data, id: tempId() },
                    ]);
                  }}
                  onDelete={(id) => {
                    setLocalVariants((prev) => prev.filter((v) => v.id !== id));
                  }}
                />
              </div>
            </TabsContent>

            <TabsContent value="addons" className="mt-6">
              <div className="rounded-xl border bg-card p-6">
                <AddonManager
                  addons={localAddons}
                  onAdd={(data) => {
                    setLocalAddons((prev) => [...prev, { ...data, id: tempId() }]);
                  }}
                  onDelete={(id) => {
                    setLocalAddons((prev) => prev.filter((a) => a.id !== id));
                  }}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex gap-3">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Menyimpan..." : "Simpan Produk"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push("/admin/menu")}>
              Batal
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}