// hooks/use-tables.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";
import type { Table } from "@/app/db/schema";

const QUERY_KEY = ["tables"];

export function useTables() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => apiClient.get<Table[]>("/api/tables"),
  });
}

export function useCreateTable() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { code: string; name: string; capacity: number }) =>
      apiClient.post<Table>("/api/tables", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Meja berhasil dibuat");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateTable() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ code, data }: { code: string; data: unknown }) =>
      apiClient.patch<Table>(`/api/tables/${code}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Meja berhasil diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteTable() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => apiClient.delete(`/api/tables/${code}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Meja berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}