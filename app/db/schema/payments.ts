import { mysqlTable, varchar, int, decimal, mysqlEnum, json, timestamp } from "drizzle-orm/mysql-core";

export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("order_id").notNull(),
  method: mysqlEnum("method", ["qris", "va_bank", "credit_card", "cash"]).notNull(),
  provider: varchar("provider", { length: 50 }),           // "midtrans", "xendit", "manual"
  providerRefId: varchar("provider_ref_id", { length: 200 }), // transaction ID dari gateway
amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "success", "failed", "expired"])
    .notNull()
    .default("pending"),
  paidAt: timestamp("paid_at"),
  rawResponse: json("raw_response"),                       // audit trail webhook response
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type NewPayment = typeof payments.$inferInsert;
export type PaymentStatus = Payment["status"];
export type PaymentMethod = Payment["method"];