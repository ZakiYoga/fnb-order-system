import { mysqlTable, varchar, int, decimal, timestamp } from "drizzle-orm/mysql-core";

export const orderItemAddons = mysqlTable("order_item_addons", {
  id: int("id").autoincrement().primaryKey(),
  orderItemId: int("order_item_id").notNull(),
  // Snapshot addon
  name: varchar("name", { length: 100 }).notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull().default("0"),
  qty: int("qty").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type OrderItemAddon = typeof orderItemAddons.$inferSelect;
export type NewOrderItemAddon = typeof orderItemAddons.$inferInsert;