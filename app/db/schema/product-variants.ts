import { mysqlTable, varchar, int, decimal, boolean, timestamp } from "drizzle-orm/mysql-core";

export const productVariants = mysqlTable("product_variants", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("product_id").notNull(),
  groupName: varchar("group_name", { length: 100 }).notNull(), // contoh: "Ukuran", "Level Pedas"
  name: varchar("name", { length: 100 }).notNull(),            // contoh: "Large", "Extra Pedas"
  priceAdjustment: decimal("price_adjustment", { precision: 10, scale: 2 }).notNull().default("0"),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ProductVariant = typeof productVariants.$inferSelect;
export type NewProductVariant = typeof productVariants.$inferInsert;