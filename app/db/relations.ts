import { relations } from "drizzle-orm";
import { tables } from "./schema/tables";
import { categories } from "./schema/categories";
import { products } from "./schema/products";
import { productVariants } from "./schema/product-variants";
import { productAddons } from "./schema/product-addons";
import { orders } from "./schema/orders";
import { orderItems } from "./schema/order-items";
import { orderItemAddons } from "./schema/order-item-addons";
import { payments } from "./schema/payments";

// tables → orders
export const tablesRelations = relations(tables, ({ many }) => ({
  orders: many(orders),
}));

// categories → products
export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

// products → category, variants, addons, orderItems
export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  variants: many(productVariants),
  addons: many(productAddons),
  orderItems: many(orderItems),
}));

// productVariants → product
export const productVariantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, {
    fields: [productVariants.productId],
    references: [products.id],
  }),
}));

// productAddons → product
export const productAddonsRelations = relations(productAddons, ({ one }) => ({
  product: one(products, {
    fields: [productAddons.productId],
    references: [products.id],
  }),
}));

// orders → table, orderItems, payments
export const ordersRelations = relations(orders, ({ one, many }) => ({
  table: one(tables, {
    fields: [orders.tableId],
    references: [tables.id],
  }),
  items: many(orderItems),
  payments: many(payments),
}));

// orderItems → order, product, addons
export const orderItemsRelations = relations(orderItems, ({ one, many }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
  addons: many(orderItemAddons),
}));

// orderItemAddons → orderItem
export const orderItemAddonsRelations = relations(orderItemAddons, ({ one }) => ({
  orderItem: one(orderItems, {
    fields: [orderItemAddons.orderItemId],
    references: [orderItems.id],
  }),
}));

// payments → order
export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
}));