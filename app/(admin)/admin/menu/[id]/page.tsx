// app/(admin)/admin/menu/[id]/page.tsx
"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { DynamicBreadcrumb } from "@/components/breadcrumb/dynamic-breadcrumb";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductBasicForm } from "@/components/admin/products/product-basic-form";
import { VariantManager } from "@/components/admin/products/variant-manager";
import { AddonManager } from "@/components/admin/products/addon-manager";

import { useProduct, useUpdateProduct } from "@/hooks/use-products";
import {
  useProductVariants, useCreateVariant, useDeleteVariant,
} from "@/hooks/use-product-variants.ts";
import {
  useProductAddons, useCreateAddon, useDeleteAddon,
} from "@/hooks/use-product-addons";
import {
  productFormSchema,
  type ProductFormInput,
  type ProductFormValues,
} from "@/lib/schemas/product.schema";

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const productId = parseInt(id);
  const router = useRouter();

  const { data: product, isLoading } = useProduct(productId);
  const updateProduct = useUpdateProduct();

  const { data: variants } = useProductVariants(productId);
  const createVariant = useCreateVariant(productId);
  const deleteVariant = useDeleteVariant(productId);

  const { data: addons } = useProductAddons(productId);
  const createAddon = useCreateAddon(productId);
  const deleteAddon = useDeleteAddon(productId);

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

  // Isi form setelah data produk berhasil di-fetch
  useEffect(() => {
    if (product) {
      methods.reset({
        categoryId: product.categoryId as never,
        name: product.name,
        description: product.description ?? "",
        price: product.price,
        imageUrl: product.imageUrl ?? "",
        isAvailable: product.isAvailable,
        isRecommended: product.isRecommended,
        sortOrder: product.sortOrder,
      });
    }
  }, [product, methods]);

  async function onSubmit(values: ProductFormValues) {
    await updateProduct.mutateAsync({ id: productId, data: values });
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full max-w-xl" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="space-y-6">
        <PageHeader title="Produk tidak ditemukan" />
        <Button onClick={() => router.push("/admin/menu")}>Kembali ke Daftar Produk</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DynamicBreadcrumb
        items={[
          { label: "Produk", href: "/admin/menu" },
          { label: product.name },
        ]}
      />

      <PageHeader title={`Edit: ${product.name}`} description="Perbarui info produk, varian, dan add-on">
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
                Varian {variants && variants.length > 0 && `(${variants.length})`}
              </TabsTrigger>
              <TabsTrigger value="addons">
                Add-on {addons && addons.length > 0 && `(${addons.length})`}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="mt-6">
              <div className="rounded-xl border bg-card p-6 max-w-xl space-y-6">
                <ProductBasicForm />
                <Button type="submit" disabled={updateProduct.isPending}>
                  {updateProduct.isPending ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </div>
            </TabsContent>

            {/* Varian & addon disinkron langsung ke API — tidak perlu submit form utama */}
            <TabsContent value="variants" className="mt-6">
              <div className="rounded-xl border bg-card p-6">
                <VariantManager
                  variants={variants ?? []}
                  onAdd={async (data) => {
                    await createVariant.mutateAsync(data);
                  }}
                  onDelete={async (vid) => {
                    await deleteVariant.mutateAsync(vid as number);
                  }}
                  isLoading={createVariant.isPending}
                />
              </div>
            </TabsContent>

            <TabsContent value="addons" className="mt-6">
              <div className="rounded-xl border bg-card p-6">
                <AddonManager
                  addons={addons ?? []}
                  onAdd={async (data) => {
                    await createAddon.mutateAsync(data);
                  }}
                  onDelete={async (aid) => {
                    await deleteAddon.mutateAsync(aid as number);
                  }}
                  isLoading={createAddon.isPending}
                />
              </div>
            </TabsContent>
          </Tabs>
        </form>
      </FormProvider>
    </div>
  );
}