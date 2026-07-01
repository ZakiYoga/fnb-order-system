// hooks/use-product-addons.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import type { ProductAddon } from "@/app/db/schema";

const key = (productId: number) => ["product-addons", productId];

export function useProductAddons(productId: number) {
  return useQuery({
    queryKey: key(productId),
    queryFn: () => apiClient.get<ProductAddon[]>(`/api/products/${productId}/addons`),
    enabled: productId > 0,
  });
}

export function useCreateAddon(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; price: string; maxQty: number }) =>
      apiClient.post<ProductAddon>(`/api/products/${productId}/addons`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(productId) });
      toast.success("Addon ditambahkan");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateAddon(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ addonId, data }: { addonId: number; data: unknown }) =>
      apiClient.patch(`/api/products/${productId}/addons/${addonId}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(productId) });
      toast.success("Addon diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteAddon(productId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (addonId: number) =>
      apiClient.delete(`/api/products/${productId}/addons/${addonId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(productId) });
      toast.success("Addon dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}