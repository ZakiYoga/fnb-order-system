// hooks/use-product-variants.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import type { ProductVariant } from "@/app/db/schema";

const key = (productId: number) => ["product-variants", productId];

export function useProductVariants(productId: number) {
  return useQuery({
    queryKey: key(productId),
    queryFn: () => apiClient.get<ProductVariant[]>(`/api/products/${productId}/variants`),
    enabled: productId > 0,
  });
}

export function useCreateVariant(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { groupName: string; name: string; priceAdjustment: string; isDefault: boolean }) =>
      apiClient.post<ProductVariant>(`/api/products/${productId}/variants`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(productId) });
      toast.success("Varian ditambahkan");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateVariant(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ variantId, data }: { variantId: number; data: unknown }) =>
      apiClient.patch(`/api/products/${productId}/variants/${variantId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(productId) });
      toast.success("Varian diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteVariant(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (variantId: number) =>
      apiClient.delete(`/api/products/${productId}/variants/${variantId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(productId) });
      toast.success("Varian dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}