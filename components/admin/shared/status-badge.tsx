// components/admin/shared/status-badge.tsx
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ── Order status ──────────────────────────────────────────────
const orderStatusConfig = {
  pending_payment: { label: "Menunggu Bayar", className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" },
  paid:            { label: "Dibayar",        className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" },
  cooking:         { label: "Dimasak",        className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
  ready:           { label: "Siap Diambil",   className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  completed:       { label: "Selesai",        className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400" },
  cancelled:       { label: "Dibatalkan",     className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" },
} as const;

// ── Table status ──────────────────────────────────────────────
const tableStatusConfig = {
  available: { label: "Tersedia",    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  occupied:  { label: "Terisi",      className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
  reserved:  { label: "Reservasi",   className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400" },
} as const;

// ── Kitchen status ────────────────────────────────────────────
const kitchenStatusConfig = {
  queued:    { label: "Antrian",  className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400" },
  cooking:   { label: "Dimasak", className: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400" },
  ready:     { label: "Siap",    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" },
  completed: { label: "Selesai", className: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400" },
} as const;

type OrderStatus   = keyof typeof orderStatusConfig;
type TableStatus   = keyof typeof tableStatusConfig;
type KitchenStatus = keyof typeof kitchenStatusConfig;

export function OrderStatusBadge({ status }: { status: string }) {
  const config = orderStatusConfig[status as OrderStatus];
  if (!config) return <Badge variant="outline">{status}</Badge>;
  return (
    <Badge variant="outline" className={cn("border-0 font-medium", config.className)}>
      {config.label}
    </Badge>
  );
}

export function TableStatusBadge({ status }: { status: string }) {
  const config = tableStatusConfig[status as TableStatus];
  if (!config) return <Badge variant="outline">{status}</Badge>;
  return (
    <Badge variant="outline" className={cn("border-0 font-medium", config.className)}>
      {config.label}
    </Badge>
  );
}

export function KitchenStatusBadge({ status }: { status: string }) {
  const config = kitchenStatusConfig[status as KitchenStatus];
  if (!config) return <Badge variant="outline">{status}</Badge>;
  return (
    <Badge variant="outline" className={cn("border-0 font-medium", config.className)}>
      {config.label}
    </Badge>
  );
}