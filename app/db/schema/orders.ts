import { mysqlTable, varchar, int, text, decimal, mysqlEnum, timestamp } from "drizzle-orm/mysql-core";

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  orderNumber: varchar("order_number", { length: 30 }).notNull().unique(), // format: ORD-YYYYMMDD-XXX
  tableId: int("table_id").notNull(),
  customerName: varchar("customer_name", { length: 100 }),
  notes: text("notes"),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull().default("0"),
  tax: decimal("tax", { precision: 10, scale: 2 }).notNull().default("0"),
  serviceCharge: decimal("service_charge", { precision: 10, scale: 2 }).notNull().default("0"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull().default("0"),
  status: mysqlEnum("status", [
    "pending_payment",
    "paid",
    "cooking",
    "ready",
    "completed",
    "cancelled",
  ])
    .notNull()
    .default("pending_payment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type OrderStatus = Order["status"];