import { pgTable, uuid, timestamp, index, unique } from "drizzle-orm/pg-core";
import { tenantsTable } from "./tenants";
import { usersTable } from "./users";

export const cartsTable = pgTable(
  "carts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenantsTable.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_carts_user").on(table.userId),
    index("idx_carts_tenant").on(table.tenantId),
    unique("carts_tenant_user").on(table.tenantId, table.userId),
  ]
);

export type Cart = typeof cartsTable.$inferSelect;
export type InsertCart = typeof cartsTable.$inferInsert;
