import { mysqlTable, varchar, int, mysqlEnum, timestamp } from "drizzle-orm/mysql-core";

export const tables = mysqlTable("tables", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  name: varchar("name", { length: 50 }).notNull(),
  capacity: int("capacity").notNull().default(4),
  status: mysqlEnum("status", ["available", "occupied", "reserved"]).notNull().default("available"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Table = typeof tables.$inferSelect;
export type NewTable = typeof tables.$inferInsert;