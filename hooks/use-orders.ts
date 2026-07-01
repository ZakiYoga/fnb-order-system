// hooks/use-orders.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { toast } from "sonner";

type OrderStatus = "pending_payment" | "paid" | "cooking" | "ready" | "completed" | "cancelled";

type OrderListItem = {
  id: number;
  orderNumber: string;
  tableId: number;
  tableCode: string;
  tableName: string;
  customerName: string | null;
  subtotal: string;
  tax: string;
  serviceCharge: string;
  total: string;
  status: OrderStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

type OrderDetail = OrderListItem & {
  items: {
    id: number;
    productId: number;
    productName: string;
    variantName: string | null;
    qty: number;
    unitPrice: string;
    subtotal: string;
    notes: string | null;
    kitchenStatus: string;
    addons: { id: number; name: string; price: string; qty: number }[];
  }[];
};

const QUERY_KEY = ["orders"];

export function useOrders(filters?: { status?: string; limit?: number }) {
  const params = new URLSearchParams();
  if (filters?.status) params.set("status", filters.status);
  if (filters?.limit)  params.set("limit", String(filters.limit));
  const qs = params.toString();

  return useQuery({
    queryKey: [...QUERY_KEY, filters],
    queryFn: () => apiClient.get<OrderListItem[]>(`/api/orders${qs ? `?${qs}` : ""}`),
    refetchInterval: 10_000, // polling 10 detik untuk realtime
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: [...QUERY_KEY, id],
    queryFn: () => apiClient.get<OrderDetail>(`/api/orders/${id}`),
    enabled: id > 0,
    refetchInterval: 5_000,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      apiClient.patch(`/api/orders/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEY });
      toast.success("Status order diperbarui");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}