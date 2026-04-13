import { pgTable, uuid, varchar, text, boolean, timestamp, integer, decimal, jsonb, check, index, unique } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { tenantsTable } from "./tenants";
import { categoriesTable } from "./categories";

export const productsTable = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenantsTable.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").references(() => categoriesTable.id, { onDelete: "set null" }),
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    stockQuantity: integer("stock_quantity").notNull().default(0),
    sku: varchar("sku", { length: 100 }),
    images: jsonb("images").notNull().default(sql`'[]'::jsonb`),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_products_tenant").on(table.tenantId),
    index("idx_products_tenant_active").on(table.tenantId, table.active),
    index("idx_products_category").on(table.categoryId),
    check("price_non_negative", sql`${table.price} >= 0`),
    check("stock_non_negative", sql`${table.stockQuantity} >= 0`),
    unique("products_tenant_sku").on(table.tenantId, table.sku),
  ]
);

export type Product = typeof productsTable.$inferSelect;
export type InsertProduct = typeof productsTable.$inferInsert;
