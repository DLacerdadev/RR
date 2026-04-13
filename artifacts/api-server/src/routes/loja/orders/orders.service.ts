import { eq, and, desc, count, sql, type SQL } from "drizzle-orm";
import { db, ordersTable, orderItemsTable, productsTable, usersTable } from "@workspace/db";

function mkErr(message: string, code: string, status: number) {
  return Object.assign(new Error(message), { code, status });
}

function parsePrice(v: unknown): number {
  return parseFloat(String(v));
}

export async function listClienteOrders(
  tenantId: string,
  userId: string,
  params: { page: number; limit: number; status?: string }
) {
  const { page, limit, status } = params;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [
    eq(ordersTable.tenantId, tenantId),
    eq(ordersTable.userId, userId),
  ];
  if (status) conditions.push(eq(ordersTable.status, status));

  const [{ total }] = await db
    .select({ total: count() })
    .from(ordersTable)
    .where(and(...conditions));

  const rows = await db
    .select({
      id: ordersTable.id,
      status: ordersTable.status,
      total: ordersTable.total,
      subtotal: ordersTable.subtotal,
      discount: ordersTable.discount,
      notes: ordersTable.notes,
      createdAt: ordersTable.createdAt,
      updatedAt: ordersTable.updatedAt,
      totalItems: sql<number>`(SELECT SUM(quantity) FROM order_items WHERE order_id = ${ordersTable.id})`,
    })
    .from(ordersTable)
    .where(and(...conditions))
    .orderBy(desc(ordersTable.createdAt))
    .limit(limit)
    .offset(offset);

  return {
    orders: rows.map((o) => ({
      ...o,
      total: parsePrice(o.total),
      subtotal: parsePrice(o.subtotal),
      discount: parsePrice(o.discount),
    })),
    total,
    page,
    limit,
  };
}

export async function getClienteOrder(tenantId: string, userId: string, orderId: string) {
  const [order] = await db
    .select()
    .from(ordersTable)
    .where(
      and(
        eq(ordersTable.id, orderId),
        eq(ordersTable.tenantId, tenantId),
        eq(ordersTable.userId, userId)
      )
    )
    .limit(1);

  if (!order) throw mkErr("Pedido não encontrado", "ORDER_NOT_FOUND", 404);

  const items = await db
    .select({
      id: orderItemsTable.id,
      productId: orderItemsTable.productId,
      productName: orderItemsTable.productName,
      productSku: orderItemsTable.productSku,
      quantity: orderItemsTable.quantity,
      unitPrice: orderItemsTable.unitPrice,
      subtotal: orderItemsTable.subtotal,
      product: {
        id: productsTable.id,
        images: productsTable.images,
      },
    })
    .from(orderItemsTable)
    .leftJoin(productsTable, eq(orderItemsTable.productId, productsTable.id))
    .where(eq(orderItemsTable.orderId, orderId));

  return {
    ...order,
    subtotal: parsePrice(order.subtotal),
    discount: parsePrice(order.discount),
    total: parsePrice(order.total),
    items: items.map((i) => ({
      ...i,
      unitPrice: parsePrice(i.unitPrice),
      subtotal: parsePrice(i.subtotal),
    })),
  };
}
