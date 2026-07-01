import { mysqlTable, varchar, int, decimal, timestamp } from "drizzle-orm/mysql-core";

export const productAddons = mysqlTable("product_addons", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("product_id").notNull(),
  name: varchar("name", { length: 100 }).notNull(), // contoh: "Extra Keju", "Telur"
  price: decimal("price", { precision: 10, scale: 2 }).notNull().default("0"),
  maxQty: int("max_qty").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ProductAddon = typeof productAddons.$inferSelect;
export type NewProductAddon = typeof productAddons.$inferInsert;