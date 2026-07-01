// app/(admin)/admin/config/nav.ts
import {
  LayoutDashboard,
  UtensilsCrossed,
  Tags,
  ShoppingCart,
  CreditCard,
  BarChart3,
  Settings,
  ChefHat,
  type LucideIcon,
  Armchair,
} from "lucide-react";

export type NavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  badge?: string;         // untuk notifikasi count (order baru, dll)
  isActive?: boolean;
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

// ── Navigasi utama admin ──────────────────────────────────────
export const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        url: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Operasional",
    items: [
      {
        title: "Orders",
        url: "/admin/orders",
        icon: ShoppingCart,
      },
      {
        title: "Payments",
        url: "/admin/payments",
        icon: CreditCard,
      },
      {
        title: "Kitchen Display",
        url: "/kds",
        icon: ChefHat,
      },
    ],
  },
  {
    label: "Menu & Produk",
    items: [
      {
        title: "Produk",
        url: "/admin/menu",
        icon: UtensilsCrossed,
      },
      {
        title: "Kategori",
        url: "/admin/categories",
        icon: Tags,
      },
    ],
  },
  {
    label: "Pengaturan",
    items: [
      {
        title: "Meja & QR Code",
        url: "/admin/tables",
        icon: Armchair,
      },
      {
        title: "Laporan",
        url: "/admin/reports",
        icon: BarChart3,
      },
      {
        title: "Pengaturan",
        url: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

// ── Label breadcrumb per URL ──────────────────────────────────
// Dipakai oleh komponen Breadcrumb di header
export const breadcrumbMap: Record<string, string> = {
  "/admin/dashboard":   "Dashboard",
  "/admin/orders":      "Orders",
  "/admin/payments":    "Payments",
  "/admin/menu":        "Produk",
  "/admin/categories":  "Kategori",
  "/admin/tables":      "Meja & QR Code",
  "/admin/reports":     "Laporan",
  "/admin/settings":    "Pengaturan",
  "/kds":               "Kitchen Display",
};