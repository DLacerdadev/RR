import { eq, and, sql } from "drizzle-orm";
import {
  db,
  cartsTable,
  cartItemsTable,
  productsTable,
  ordersTable,
  orderItemsTable,
  stockMovementsTable,
} from "@workspace/db";

function mkErr(message: string, code: string, status: number) {
  return Object.assign(new Error(message), { code, status });
}

function parsePrice(v: unknown): number {
  return parseFloat(String(v));
}

// ─────────────────────────────────────────────
// Get or create cart (always returns a cart)
// ─────────────────────────────────────────────
async function getOrCreateCart(tenantId: string, userId: string) {
  const [existing] = await db
    .select()
    .from(cartsTable)
    .where(and(eq(cartsTable.tenantId, tenantId), eq(cartsTable.userId, userId)))
    .limit(1);

  if (existing) return existing;

  const [created] = await db
    .insert(cartsTable)
    .values({ tenantId, userId })
    .returning();
  return created;
}

// ─────────────────────────────────────────────
// Get cart with items
// ─────────────────────────────────────────────
export async function getCart(tenantId: string, userId: string) {
  const cart = await getOrCreateCart(tenantId, userId);

  const items = await db
    .select({
      id: cartItemsTable.id,
      quantity: cartItemsTable.quantity,
      unitPrice: cartItemsTable.unitPrice,
      product: {
        id: productsTable.id,
        name: productsTable.name,
        price: productsTable.price,
        stockQuantity: productsTable.stockQuantity,
        images: productsTable.images,
        sku: productsTable.sku,
        active: productsTable.active,
      },
    })
    .from(cartItemsTable)
    .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.cartId, cart.id));

  const enriched = items.map((item) => ({
    id: item.id,
    quantity: item.quantity,
    unitPrice: parsePrice(item.unitPrice),
    subtotal: item.quantity * parsePrice(item.unitPrice),
    product: {
      ...item.product,
      price: parsePrice(item.product.price),
    },
    stockInsufficient: item.quantity > item.product.stockQuantity,
  }));

  const subtotal = enriched.reduce((acc, i) => acc + i.subtotal, 0);
  const totalItems = enriched.reduce((acc, i) => acc + i.quantity, 0);

  return {
    id: cart.id,
    items: enriched,
    total_items: totalItems,
    subtotal,
  };
}

// ─────────────────────────────────────────────
// Add item to cart
// ─────────────────────────────────────────────
export async function addCartItem(
  tenantId: string,
  userId: string,
  body: { product_id: string; quantity: number }
) {
  const { product_id, quantity } = body;
  if (!product_id || !quantity || quantity < 1) {
    throw mkErr("product_id e quantity são obrigatórios (quantity >= 1)", "INVALID_BODY", 400);
  }

  // Validate product exists, is active, belongs to tenant
  const [product] = await db
    .select()
    .from(productsTable)
    .where(
      and(
        eq(productsTable.id, product_id),
        eq(productsTable.tenantId, tenantId),
        eq(productsTable.active, true)
      )
    )
    .limit(1);

  if (!product) throw mkErr("Produto não encontrado ou inativo", "PRODUCT_NOT_FOUND", 404);

  const cart = await getOrCreateCart(tenantId, userId);

  // Check if item already in cart
  const [existing] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.cartId, cart.id), eq(cartItemsTable.productId, product_id)))
    .limit(1);

  const newQty = existing ? existing.quantity + quantity : quantity;

  if (newQty > product.stockQuantity) {
    throw mkErr(
      `Estoque insuficiente. Disponível: ${product.stockQuantity}`,
      "INSUFFICIENT_STOCK",
      400
    );
  }

  if (existing) {
    await db
      .update(cartItemsTable)
      .set({ quantity: newQty })
      .where(eq(cartItemsTable.id, existing.id));
  } else {
    await db.insert(cartItemsTable).values({
      cartId: cart.id,
      productId: product_id,
      quantity,
      unitPrice: String(product.price),
    });
  }

  return getCart(tenantId, userId);
}

// ─────────────────────────────────────────────
// Update cart item quantity
// ─────────────────────────────────────────────
export async function updateCartItem(
  tenantId: string,
  userId: string,
  itemId: string,
  body: { quantity: number }
) {
  const { quantity } = body;
  if (quantity === undefined || quantity < 0) {
    throw mkErr("quantity deve ser >= 0", "INVALID_BODY", 400);
  }

  const cart = await getOrCreateCart(tenantId, userId);

  const [item] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.cartId, cart.id)))
    .limit(1);

  if (!item) throw mkErr("Item não encontrado no carrinho", "ITEM_NOT_FOUND", 404);

  if (quantity === 0) {
    await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
    return getCart(tenantId, userId);
  }

  const [product] = await db
    .select({ stockQuantity: productsTable.stockQuantity })
    .from(productsTable)
    .where(eq(productsTable.id, item.productId))
    .limit(1);

  if (product && quantity > product.stockQuantity) {
    throw mkErr(
      `Estoque insuficiente. Disponível: ${product.stockQuantity}`,
      "INSUFFICIENT_STOCK",
      400
    );
  }

  await db
    .update(cartItemsTable)
    .set({ quantity })
    .where(eq(cartItemsTable.id, itemId));

  return getCart(tenantId, userId);
}

// ─────────────────────────────────────────────
// Remove single item
// ─────────────────────────────────────────────
export async function removeCartItem(tenantId: string, userId: string, itemId: string) {
  const cart = await getOrCreateCart(tenantId, userId);

  const [item] = await db
    .select()
    .from(cartItemsTable)
    .where(and(eq(cartItemsTable.id, itemId), eq(cartItemsTable.cartId, cart.id)))
    .limit(1);

  if (!item) throw mkErr("Item não encontrado no carrinho", "ITEM_NOT_FOUND", 404);

  await db.delete(cartItemsTable).where(eq(cartItemsTable.id, itemId));
  return getCart(tenantId, userId);
}

// ─────────────────────────────────────────────
// Clear cart items
// ─────────────────────────────────────────────
export async function clearCart(tenantId: string, userId: string) {
  const cart = await getOrCreateCart(tenantId, userId);
  await db.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));
  return getCart(tenantId, userId);
}

// ─────────────────────────────────────────────
// Checkout — transação atômica
// ─────────────────────────────────────────────
export async function checkout(tenantId: string, userId: string, body: { notes?: string }) {
  return db.transaction(async (tx) => {
    // 1. Lock cart and items
    const [cart] = await tx
      .select()
      .from(cartsTable)
      .where(and(eq(cartsTable.tenantId, tenantId), eq(cartsTable.userId, userId)))
      .limit(1);

    if (!cart) throw mkErr("Carrinho não encontrado", "CART_NOT_FOUND", 404);

    const items = await tx
      .select({
        id: cartItemsTable.id,
        quantity: cartItemsTable.quantity,
        unitPrice: cartItemsTable.unitPrice,
        product: {
          id: productsTable.id,
          name: productsTable.name,
          sku: productsTable.sku,
          stockQuantity: productsTable.stockQuantity,
          price: productsTable.price,
        },
      })
      .from(cartItemsTable)
      .innerJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
      .where(eq(cartItemsTable.cartId, cart.id));

    if (items.length === 0) throw mkErr("Carrinho está vazio", "CART_EMPTY", 400);

    // 2. Re-validate stock for each item (lock rows)
    for (const item of items) {
      const [locked] = await tx
        .select({ stockQuantity: productsTable.stockQuantity })
        .from(productsTable)
        .where(eq(productsTable.id, item.product.id))
        .for("update");

      if (!locked || locked.stockQuantity < item.quantity) {
        throw mkErr(
          `Estoque insuficiente para "${item.product.name}". Disponível: ${locked?.stockQuantity ?? 0}`,
          "INSUFFICIENT_STOCK",
          400
        );
      }
    }

    // 3. Compute totals
    const subtotal = items.reduce(
      (acc, i) => acc + i.quantity * parsePrice(i.unitPrice),
      0
    );
    const total = subtotal; // No discount in Sprint 3

    // 4. Create order
    const [order] = await tx
      .insert(ordersTable)
      .values({
        tenantId,
        userId,
        status: "pendente",
        subtotal: String(subtotal.toFixed(2)),
        discount: "0",
        total: String(total.toFixed(2)),
        notes: body.notes ?? null,
      })
      .returning();

    // 5. Create order items + decrement stock + register movements
    for (const item of items) {
      const unitPrice = parsePrice(item.unitPrice);
      const itemSubtotal = item.quantity * unitPrice;
      const qtyBefore = item.product.stockQuantity;
      const qtyAfter = qtyBefore - item.quantity;

      await tx.insert(orderItemsTable).values({
        orderId: order.id,
        productId: item.product.id,
        productName: item.product.name,
        productSku: item.product.sku ?? null,
        quantity: item.quantity,
        unitPrice: String(unitPrice.toFixed(2)),
        subtotal: String(itemSubtotal.toFixed(2)),
      });

      await tx
        .update(productsTable)
        .set({ stockQuantity: qtyAfter })
        .where(eq(productsTable.id, item.product.id));

      await tx.insert(stockMovementsTable).values({
        tenantId,
        productId: item.product.id,
        type: "saida",
        quantity: item.quantity,
        quantityBefore: qtyBefore,
        quantityAfter: qtyAfter,
        reason: `Pedido #${order.id.slice(0, 8)}`,
        referenceId: order.id,
        referenceType: "order",
        createdBy: userId,
      });
    }

    // 6. Clear cart items
    await tx.delete(cartItemsTable).where(eq(cartItemsTable.cartId, cart.id));

    // 7. Return full order
    const orderItems = await tx
      .select()
      .from(orderItemsTable)
      .where(eq(orderItemsTable.orderId, order.id));

    return {
      ...order,
      subtotal: parsePrice(order.subtotal),
      discount: parsePrice(order.discount),
      total: parsePrice(order.total),
      items: orderItems.map((i) => ({
        ...i,
        unitPrice: parsePrice(i.unitPrice),
        subtotal: parsePrice(i.subtotal),
      })),
    };
  });
}
