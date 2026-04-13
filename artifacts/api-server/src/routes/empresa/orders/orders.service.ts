import { eq, and, desc, count, ilike, or, gte, lte, sql, type SQL } from "drizzle-orm";
import {
  db,
  ordersTable,
  orderItemsTable,
  productsTable,
  usersTable,
  stockMovementsTable,
} from "@workspace/db";

function mkErr(message: string, code: string, status: number) {
  return Object.assign(new Error(message), { code, status });
}

function parsePrice(v: unknown): number {
  return parseFloat(String(v));
}

// ─── Status state machine ─────────────────────
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pendente: ["pago", "cancelado"],
  pago: ["em_separacao", "cancelado"],
  em_separacao: ["enviado", "cancelado"],
  enviado: ["entregue"],
  entregue: [],
  cancelado: [],
};

// ─── Summary ─────────────────────────────────
export async function getOrdersSummary(tenantId: string) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [todayRow] = await db
    .select({
      total_orders: count(),
      total_revenue: sql<string>`COALESCE(SUM(total), 0)`,
    })
    .from(ordersTable)
    .where(
      and(
        eq(ordersTable.tenantId, tenantId),
        gte(ordersTable.createdAt, startOfToday),
        sql`${ordersTable.status} != 'cancelado'`
      )
    );

  const [monthRow] = await db
    .select({
      total_orders: count(),
      total_revenue: sql<string>`COALESCE(SUM(total), 0)`,
    })
    .from(ordersTable)
    .where(
      and(
        eq(ordersTable.tenantId, tenantId),
        gte(ordersTable.createdAt, startOfMonth),
        sql`${ordersTable.status} != 'cancelado'`
      )
    );

  const statusRows = await db
    .select({ status: ordersTable.status, qty: count() })
    .from(ordersTable)
    .where(eq(ordersTable.tenantId, tenantId))
    .groupBy(ordersTable.status);

  const by_status: Record<string, number> = {
    pendente: 0, pago: 0, em_separacao: 0, enviado: 0, entregue: 0, cancelado: 0,
  };
  for (const row of statusRows) {
    by_status[row.status] = row.qty;
  }

  return {
    today: {
      total_orders: todayRow.total_orders,
      total_revenue: parsePrice(todayRow.total_revenue),
    },
    this_month: {
      total_orders: monthRow.total_orders,
      total_revenue: parsePrice(monthRow.total_revenue),
    },
    by_status,
  };
}

// ─── List orders ──────────────────────────────
export async function listEmpresaOrders(
  tenantId: string,
  params: {
    page: number;
    limit: number;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
  }
) {
  const { page, limit, status, dateFrom, dateTo, search } = params;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [eq(ordersTable.tenantId, tenantId)];
  if (status) conditions.push(eq(ordersTable.status, status));
  if (dateFrom) conditions.push(gte(ordersTable.createdAt, new Date(dateFrom)));
  if (dateTo) {
    const end = new Date(dateTo);
    end.setHours(23, 59, 59, 999);
    conditions.push(lte(ordersTable.createdAt, end));
  }
  if (search) {
    conditions.push(
      or(
        ilike(usersTable.name, `%${search}%`),
        ilike(usersTable.email, `%${search}%`),
        sql`CAST(${ordersTable.id} AS text) ILIKE ${'%' + search + '%'}`
      ) as SQL
    );
  }

  const where = and(...conditions);

  const [{ total }] = await db
    .select({ total: count() })
    .from(ordersTable)
    .innerJoin(usersTable, eq(ordersTable.userId, usersTable.id))
    .where(where);

  const rows = await db
    .select({
      id: ordersTable.id,
      status: ordersTable.status,
      total: ordersTable.total,
      subtotal: ordersTable.subtotal,
      discount: ordersTable.discount,
      createdAt: ordersTable.createdAt,
      updatedAt: ordersTable.updatedAt,
      totalItems: sql<number>`(SELECT SUM(quantity) FROM order_items WHERE order_id = ${ordersTable.id})`,
      cliente: {
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
      },
    })
    .from(ordersTable)
    .innerJoin(usersTable, eq(ordersTable.userId, usersTable.id))
    .where(where)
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

// ─── Get single order ─────────────────────────
export async function getEmpresaOrder(tenantId: string, orderId: string) {
  const [order] = await db
    .select({
      id: ordersTable.id,
      status: ordersTable.status,
      subtotal: ordersTable.subtotal,
      discount: ordersTable.discount,
      total: ordersTable.total,
      notes: ordersTable.notes,
      cancelledReason: ordersTable.cancelledReason,
      cancelledAt: ordersTable.cancelledAt,
      paymentId: ordersTable.paymentId,
      paymentMethod: ordersTable.paymentMethod,
      createdAt: ordersTable.createdAt,
      updatedAt: ordersTable.updatedAt,
      cliente: {
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
      },
    })
    .from(ordersTable)
    .innerJoin(usersTable, eq(ordersTable.userId, usersTable.id))
    .where(and(eq(ordersTable.id, orderId), eq(ordersTable.tenantId, tenantId)))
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
      product: { images: productsTable.images },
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

// ─── Update order status ──────────────────────
export async function updateOrderStatus(
  tenantId: string,
  orderId: string,
  userId: string,
  body: { status: string; notes?: string; cancelled_reason?: string }
) {
  const { status: newStatus, notes, cancelled_reason } = body;

  return db.transaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(ordersTable)
      .where(and(eq(ordersTable.id, orderId), eq(ordersTable.tenantId, tenantId)))
      .for("update")
      .limit(1);

    if (!order) throw mkErr("Pedido não encontrado", "ORDER_NOT_FOUND", 404);

    const allowed = ALLOWED_TRANSITIONS[order.status] ?? [];
    if (!allowed.includes(newStatus)) {
      throw mkErr(
        `Transição inválida: ${order.status} → ${newStatus}. Permitidos: ${allowed.join(", ") || "nenhum"}`,
        "INVALID_TRANSITION",
        400
      );
    }

    const updateData: Partial<typeof ordersTable.$inferInsert> = { status: newStatus };
    if (notes) updateData.notes = notes;

    if (newStatus === "cancelado") {
      if (!cancelled_reason) {
        throw mkErr("cancelled_reason é obrigatório ao cancelar", "MISSING_REASON", 400);
      }
      updateData.cancelledReason = cancelled_reason;
      updateData.cancelledAt = new Date();

      // Devolver estoque para cada item
      const items = await tx
        .select()
        .from(orderItemsTable)
        .where(eq(orderItemsTable.orderId, orderId));

      for (const item of items) {
        const [product] = await tx
          .select({ stockQuantity: productsTable.stockQuantity })
          .from(productsTable)
          .where(eq(productsTable.id, item.productId))
          .for("update");

        if (product) {
          const qtyBefore = product.stockQuantity;
          const qtyAfter = qtyBefore + item.quantity;

          await tx
            .update(productsTable)
            .set({ stockQuantity: qtyAfter })
            .where(eq(productsTable.id, item.productId));

          await tx.insert(stockMovementsTable).values({
            tenantId,
            productId: item.productId,
            type: "entrada",
            quantity: item.quantity,
            quantityBefore: qtyBefore,
            quantityAfter: qtyAfter,
            reason: `Cancelamento do pedido #${orderId.slice(0, 8)}: ${cancelled_reason}`,
            referenceId: orderId,
            referenceType: "order_cancel",
            createdBy: userId,
          });
        }
      }
    }

    await tx
      .update(ordersTable)
      .set(updateData)
      .where(eq(ordersTable.id, orderId));

    return getEmpresaOrder(tenantId, orderId);
  });
}
