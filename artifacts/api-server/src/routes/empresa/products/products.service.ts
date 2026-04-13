import { eq, and, or, ilike, asc, desc, count, sql, type SQL } from "drizzle-orm";
import { db, productsTable, categoriesTable, stockMovementsTable } from "@workspace/db";

function mkErr(message: string, code: string, status: number) {
  return Object.assign(new Error(message), { code, status });
}

function parseProduct(p: typeof productsTable.$inferSelect) {
  return { ...p, price: parseFloat(String(p.price)) };
}

export async function listProducts(
  tenantId: string,
  params: {
    page: number;
    limit: number;
    categoryId?: string;
    active?: boolean;
    search?: string;
    orderBy?: string;
  }
) {
  const { page, limit, categoryId, active, search, orderBy } = params;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [eq(productsTable.tenantId, tenantId)];
  if (categoryId) conditions.push(eq(productsTable.categoryId, categoryId));
  if (active !== undefined) conditions.push(eq(productsTable.active, active));
  if (search) {
    conditions.push(
      or(ilike(productsTable.name, `%${search}%`), ilike(productsTable.sku, `%${search}%`)) as SQL
    );
  }

  const where = and(...conditions);

  const orderMap: Record<string, SQL> = {
    name: asc(productsTable.name),
    price: asc(productsTable.price),
    stock_quantity: asc(productsTable.stockQuantity),
    created_at: desc(productsTable.createdAt),
  };
  const order = orderMap[orderBy ?? "created_at"] ?? desc(productsTable.createdAt);

  const rows = await db
    .select({
      id: productsTable.id,
      tenantId: productsTable.tenantId,
      categoryId: productsTable.categoryId,
      name: productsTable.name,
      sku: productsTable.sku,
      price: productsTable.price,
      stockQuantity: productsTable.stockQuantity,
      active: productsTable.active,
      images: productsTable.images,
      createdAt: productsTable.createdAt,
      updatedAt: productsTable.updatedAt,
      categoryName: categoriesTable.name,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(where)
    .orderBy(order)
    .limit(limit)
    .offset(offset);

  const [{ total }] = await db.select({ total: count() }).from(productsTable).where(where);

  const products = rows.map((r) => ({
    ...parseProduct(r as typeof productsTable.$inferSelect),
    category: r.categoryName ? { id: r.categoryId, name: r.categoryName } : null,
    images: Array.isArray(r.images) ? (r.images as string[])[0] ?? null : null,
  }));

  return { products, total: Number(total), page, limit };
}

export async function createProduct(
  tenantId: string,
  userId: string,
  data: {
    name: string;
    description?: string;
    price: number;
    stockQuantity?: number;
    sku?: string;
    categoryId?: string;
    images?: string[];
    active?: boolean;
  }
) {
  if (!data.name) throw mkErr("Nome é obrigatório.", "MISSING_NAME", 400);
  if (data.price === undefined || data.price < 0) throw mkErr("Preço inválido.", "INVALID_PRICE", 400);

  if (data.sku) {
    const [dup] = await db
      .select()
      .from(productsTable)
      .where(and(eq(productsTable.tenantId, tenantId), eq(productsTable.sku, data.sku)));
    if (dup) throw mkErr("SKU já existe para esta empresa.", "DUPLICATE_SKU", 409);
  }

  const stockQty = data.stockQuantity ?? 0;

  const [product] = await db
    .insert(productsTable)
    .values({
      tenantId,
      name: data.name,
      description: data.description,
      price: String(data.price),
      stockQuantity: stockQty,
      sku: data.sku,
      categoryId: data.categoryId,
      images: data.images ?? [],
      active: data.active ?? true,
    })
    .returning();

  if (stockQty > 0) {
    await db.insert(stockMovementsTable).values({
      tenantId,
      productId: product.id,
      type: "entrada",
      quantity: stockQty,
      quantityBefore: 0,
      quantityAfter: stockQty,
      reason: "Estoque inicial",
      createdBy: userId,
    });
  }

  return parseProduct(product);
}

export async function getProduct(tenantId: string, id: string) {
  const [row] = await db
    .select({
      product: productsTable,
      categoryName: categoriesTable.name,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(and(eq(productsTable.id, id), eq(productsTable.tenantId, tenantId)));

  if (!row) throw mkErr("Produto não encontrado.", "NOT_FOUND", 404);

  const movements = await db
    .select()
    .from(stockMovementsTable)
    .where(eq(stockMovementsTable.productId, id))
    .orderBy(desc(stockMovementsTable.createdAt))
    .limit(20);

  return {
    ...parseProduct(row.product),
    category: row.categoryName ? { id: row.product.categoryId, name: row.categoryName } : null,
    movements,
  };
}

export async function updateProduct(
  tenantId: string,
  id: string,
  data: {
    name?: string;
    description?: string;
    price?: number;
    sku?: string;
    categoryId?: string | null;
    images?: string[];
    active?: boolean;
  }
) {
  const [product] = await db
    .select()
    .from(productsTable)
    .where(and(eq(productsTable.id, id), eq(productsTable.tenantId, tenantId)));

  if (!product) throw mkErr("Produto não encontrado.", "NOT_FOUND", 404);

  if (data.sku && data.sku !== product.sku) {
    const [dup] = await db
      .select()
      .from(productsTable)
      .where(and(eq(productsTable.tenantId, tenantId), eq(productsTable.sku, data.sku)));
    if (dup) throw mkErr("SKU já existe para esta empresa.", "DUPLICATE_SKU", 409);
  }

  const updateData: Partial<typeof productsTable.$inferInsert> = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.price !== undefined) updateData.price = String(data.price);
  if (data.sku !== undefined) updateData.sku = data.sku;
  if ("categoryId" in data) updateData.categoryId = data.categoryId ?? undefined;
  if (data.images !== undefined) updateData.images = data.images;
  if (data.active !== undefined) updateData.active = data.active;

  const [updated] = await db
    .update(productsTable)
    .set(updateData)
    .where(and(eq(productsTable.id, id), eq(productsTable.tenantId, tenantId)))
    .returning();

  return parseProduct(updated);
}

export async function softDeleteProduct(tenantId: string, id: string) {
  const [product] = await db
    .select()
    .from(productsTable)
    .where(and(eq(productsTable.id, id), eq(productsTable.tenantId, tenantId)));

  if (!product) throw mkErr("Produto não encontrado.", "NOT_FOUND", 404);

  await db
    .update(productsTable)
    .set({ active: false })
    .where(and(eq(productsTable.id, id), eq(productsTable.tenantId, tenantId)));
}

export async function adjustStock(
  tenantId: string,
  productId: string,
  userId: string,
  data: { quantity: number; type: "entrada" | "saida" | "ajuste"; reason?: string }
) {
  if (!["entrada", "saida", "ajuste"].includes(data.type)) {
    throw mkErr("Tipo inválido. Use: entrada, saida ou ajuste.", "INVALID_TYPE", 400);
  }
  if (!Number.isInteger(data.quantity) || data.quantity <= 0) {
    throw mkErr("Quantidade deve ser inteiro positivo.", "INVALID_QUANTITY", 400);
  }

  return await db.transaction(async (tx) => {
    const [product] = await tx
      .select()
      .from(productsTable)
      .where(and(eq(productsTable.id, productId), eq(productsTable.tenantId, tenantId)))
      .for("update");

    if (!product) throw mkErr("Produto não encontrado.", "NOT_FOUND", 404);

    const before = product.stockQuantity;
    let after: number;

    if (data.type === "entrada") {
      after = before + data.quantity;
    } else if (data.type === "saida") {
      if (before < data.quantity) {
        throw mkErr(
          `Estoque insuficiente. Disponível: ${before}, solicitado: ${data.quantity}.`,
          "INSUFFICIENT_STOCK",
          400
        );
      }
      after = before - data.quantity;
    } else {
      after = data.quantity;
    }

    const [updatedProduct] = await tx
      .update(productsTable)
      .set({ stockQuantity: after })
      .where(and(eq(productsTable.id, productId), eq(productsTable.tenantId, tenantId)))
      .returning();

    const [movement] = await tx
      .insert(stockMovementsTable)
      .values({
        tenantId,
        productId,
        type: data.type,
        quantity: data.quantity,
        quantityBefore: before,
        quantityAfter: after,
        reason: data.reason,
        createdBy: userId,
      })
      .returning();

    return { product: parseProduct(updatedProduct), movement };
  });
}
