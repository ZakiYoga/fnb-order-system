// app/types/index.ts
// Central type definitions — re-export dari schema Drizzle + custom API types

export type {
  Table,
  NewTable,
  Category,
  NewCategory,
  Product,
  NewProduct,
  ProductVariant,
  NewProductVariant,
  ProductAddon,
  NewProductAddon,
  Order,
  NewOrder,
  OrderStatus,
  OrderItem,
  NewOrderItem,
  KitchenStatus,
  OrderItemAddon,
  NewOrderItemAddon,
  Payment,
  NewPayment,
  PaymentStatus,
  PaymentMethod,
  User,
  NewUser,
  UserRole,
  Setting,
  NewSetting,
} from "@/app/db/schema";

// ── API Response types ────────────────────────────────────
export type ApiResponse<T> = {
  success: true;
  data: T;
  message?: string;
} | {
  success: false;
  error: string;
  details?: unknown;
};

// ── Menu types (untuk customer — product dengan relasi) ───
export type ProductWithRelations = {
  id: number;
  categoryId: number;
  name: string;
  description: string | null;
  price: string;
  imageUrl: string | null;
  isAvailable: boolean;
  isRecommended: boolean;
  sortOrder: number;
  variants: {
    id: number;
    groupName: string;
    name: string;
    priceAdjustment: string;
    isDefault: boolean;
  }[];
  addons: {
    id: number;
    name: string;
    price: string;
    maxQty: number;
  }[];
};

export type CategoryWithProducts = {
  id: number;
  name: string;
  slug: string;
  sortOrder: number;
  products: ProductWithRelations[];
};

// ── Cart types (client-side Zustand) ─────────────────────
export type CartItem = {
  productId: number;
  productName: string;
  basePrice: number;
  selectedVariant: {
    id: number;
    groupName: string;
    name: string;
    priceAdjustment: number;
  } | null;
  selectedAddons: {
    id: number;
    name: string;
    price: number;
    qty: number;
  }[];
  qty: number;
  notes: string;
  totalPrice: number; // basePrice + variant + addons (per unit × qty)
};

// ── Order types (dengan relasi untuk display) ─────────────
export type OrderWithItems = {
  id: number;
  orderNumber: string;
  tableId: number;
  table: { code: string; name: string };
  customerName: string | null;
  notes: string | null;
  subtotal: string;
  tax: string;
  serviceCharge: string;
  total: string;
  status: import("@/app/db/schema").OrderStatus;
  createdAt: Date;
  updatedAt: Date;
  items: {
    id: number;
    productId: number;
    productName: string;
    variantName: string | null;
    qty: number;
    unitPrice: string;
    subtotal: string;
    notes: string | null;
    kitchenStatus: import("@/app/db/schema").KitchenStatus;
    addons: {
      id: number;
      name: string;
      price: string;
      qty: number;
    }[];
  }[];
};

// ── Auth types ────────────────────────────────────────────
export type JwtPayload = {
  sub: string;       // user id
  email: string;
  name: string;
  role: import("@/app/db/schema").UserRole;
  iat: number;
  exp: number;
};

export type AuthSession = Omit<JwtPayload, "iat" | "exp">;