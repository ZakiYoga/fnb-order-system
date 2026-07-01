// hooks/use-categories.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import type { Category } from "@/app/db/schema";

const QUERY_KEY = ["categories"];

// ── Fetch all ─────────────────────────────────────────────────
export function useCategories() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => apiClient.get<Category[]>("/api/categories"),
  });
}

// ── Create ────────────────────────────────────────────────────
export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; slug: string; sortOrder: number }) =>
      apiClient.post<Category>("/api/categories", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Kategori berhasil dibuat");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

// ── Update ────────────────────────────────────────────────────
export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Category> }) =>
      apiClient.patch<Category>(`/api/categories/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Kategori berhasil diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

// ── Delete ────────────────────────────────────────────────────
export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiClient.delete(`/api/categories/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Kategori berhasil dihapus");
    },
    onError: (err: Error) => {
      toast.error(err.message, { duration: 5000 });
    }
  });
}