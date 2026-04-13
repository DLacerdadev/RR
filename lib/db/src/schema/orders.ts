import { pgTable, uuid, varchar, text, decimal, timestamp, check, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { tenantsTable } from "./tenants";
import { usersTable } from "./users";

export const ordersTable = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id").notNull().references(() => tenantsTable.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull().references(() => usersTable.id),
    status: varchar("status", { length: 30 }).notNull().default("pendente"),
    subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
    discount: decimal("discount", { precision: 10, scale: 2 }).notNull().default("0"),
    total: decimal("total", { precision: 10, scale: 2 }).notNull(),
    notes: text("notes"),
    paymentId: varchar("payment_id", { length: 255 }),
    paymentMethod: varchar("payment_method", { length: 50 }),
    cancelledReason: text("cancelled_reason"),
    cancelledAt: timestamp("cancelled_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_orders_tenant").on(table.tenantId),
    index("idx_orders_user").on(table.userId),
    index("idx_orders_status").on(table.tenantId, table.status),
    index("idx_orders_created").on(table.tenantId, table.createdAt),
    check("order_status_check", sql`${table.status} IN ('pendente','pago','em_separacao','enviado','entregue','cancelado')`),
  ]
);

export type Order = typeof ordersTable.$inferSelect;
export type InsertOrder = typeof ordersTable.$inferInsert;
