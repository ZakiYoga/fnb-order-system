// app/(admin)/admin/orders/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { ShoppingCart, RefreshCw, Eye } from "lucide-react";

import { PageHeader } from "@/components/admin/page-header";
import { DynamicBreadcrumb } from "@/components/breadcrumb/dynamic-breadcrumb";
import { OrderStatusBadge } from "@/components/admin/shared/status-badge";
import { EmptyState } from "@/components/admin/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrders } from "@/hooks/use-orders";

const STATUS_FILTERS = [
  { value: "all",             label: "Semua Status" },
  { value: "pending_payment", label: "Menunggu Bayar" },
  { value: "paid",            label: "Dibayar" },
  { value: "cooking",         label: "Dimasak" },
  { value: "ready",           label: "Siap Diambil" },
  { value: "completed",       label: "Selesai" },
  { value: "cancelled",       label: "Dibatalkan" },
];

export default function OrdersPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: orders, isLoading, refetch, isFetching } = useOrders({
    status: statusFilter !== "all" ? statusFilter : undefined,
  });

  function formatPrice(price: string) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(parseFloat(price));
  }

  function formatDate(date: string) {
    return format(new Date(date), "dd MMM, HH:mm", { locale: localeId });
  }

  return (
    <div className="space-y-6">
      <DynamicBreadcrumb />

      <PageHeader
        title="Orders"
        description="Pantau semua pesanan masuk — diperbarui otomatis setiap 10 detik"
      >
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Perbarui
        </Button>
      </PageHeader>

      {/* Filter */}
      <div className="flex items-center gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTERS.map((f) => (
              <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Indikator polling aktif */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          Live
        </div>
      </div>

      {/* Tabel Orders */}
      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No. Order</TableHead>
              <TableHead>Meja</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Waktu</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="w-16 text-right">Detail</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : orders?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <EmptyState
                    icon={ShoppingCart}
                    title="Tidak ada order"
                    description={
                      statusFilter !== "all"
                        ? "Tidak ada order dengan status ini."
                        : "Belum ada order masuk hari ini."
                    }
                  />
                </TableCell>
              </TableRow>
            ) : (
              orders?.map((order) => (
                <TableRow
                  key={order.id}
                  className="cursor-pointer"
                  onClick={() => router.push(`/admin/orders/${order.id}`)}
                >
                  <TableCell>
                    <span className="font-mono text-sm font-medium">
                      {order.orderNumber}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {order.tableCode} — {order.tableName}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {order.customerName ?? "—"}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell className="text-right font-mono font-medium">
                    {formatPrice(order.total)}
                  </TableCell>
                  <TableCell className="text-center">
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/admin/orders/${order.id}`);
                      }}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}