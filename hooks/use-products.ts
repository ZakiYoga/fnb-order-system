// hooks/use-products.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import type { Product } from "@/app/db/schema";

type ProductWithCategory = Product & { categoryName: string };

const QUERY_KEY = ["products"];

export function useProducts(categoryId?: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, { categoryId }],
    queryFn: () => {
      const params = categoryId ? `?categoryId=${categoryId}` : "";
      return apiClient.get<ProductWithCategory[]>(`/api/products${params}`);
    },
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () =>
      apiClient.get<Product & {
        variants: { id: number; groupName: string; name: string; priceAdjustment: string; isDefault: boolean }[];
        addons:   { id: number; name: string; price: string; maxQty: number }[];
      }>(`/api/products/${id}`),
    enabled: id > 0,
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: unknown) => apiClient.post<Product>("/api/products", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Produk berhasil dibuat");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: unknown }) =>
      apiClient.patch<Product>(`/api/products/${id}`, data),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      qc.invalidateQueries({ queryKey: [...QUERY_KEY, id] });
      toast.success("Produk berhasil diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/api/products/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Produk berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useToggleProductAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isAvailable }: { id: number; isAvailable: boolean }) =>
      apiClient.patch(`/api/products/${id}`, { isAvailable }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Status produk diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}