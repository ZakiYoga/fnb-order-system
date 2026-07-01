import { mysqlTable, varchar, int, text, decimal, mysqlEnum, timestamp } from "drizzle-orm/mysql-core";

export const orderItems = mysqlTable("order_items", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("order_id").notNull(),
  productId: int("product_id").notNull(),
  // Snapshot — tidak berubah meski produk diedit/dihapus
  productName: varchar("product_name", { length: 150 }).notNull(),
  variantName: varchar("variant_name", { length: 200 }),  // "Ukuran: Large, Level Pedas: Extra"
  qty: int("qty").notNull().default(1),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  notes: text("notes"),
  kitchenStatus: mysqlEnum("kitchen_status", ["queued", "cooking", "ready", "completed"])
    .notNull()
    .default("queued"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;
export type KitchenStatus = OrderItem["kitchenStatus"];