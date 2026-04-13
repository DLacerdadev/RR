import { eq, and, or, ilike, asc, desc, count, type SQL } from "drizzle-orm";
import { db, tenantsTable, productsTable, categoriesTable } from "@workspace/db";

function mkErr(message: string, code: string, status: number) {
  return Object.assign(new Error(message), { code, status });
}

export async function getTenantBySlug(slug: string) {
  const [tenant] = await db
    .select()
    .from(tenantsTable)
    .where(and(eq(tenantsTable.slug, slug), eq(tenantsTable.active, true)));

  if (!tenant) throw mkErr("Loja não encontrada ou inativa.", "NOT_FOUND", 404);
  return tenant;
}

export async function listPublicProducts(
  tenantId: string,
  params: { page: number; limit: number; categoryId?: string; search?: string; orderBy?: string }
) {
  const { page, limit, categoryId, search, orderBy } = params;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [
    eq(productsTable.tenantId, tenantId),
    eq(productsTable.active, true),
  ];
  if (categoryId) conditions.push(eq(productsTable.categoryId, categoryId));
  if (search) {
    conditions.push(
      or(ilike(productsTable.name, `%${search}%`), ilike(productsTable.description, `%${search}%`)) as SQL
    );
  }

  const where = and(...conditions);

  const orderMap: Record<string, SQL> = {
    name: asc(productsTable.name),
    price: asc(productsTable.price),
    created_at: desc(productsTable.createdAt),
  };
  const order = orderMap[orderBy ?? "created_at"] ?? desc(productsTable.createdAt);

  const rows = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      price: productsTable.price,
      stockQuantity: productsTable.stockQuantity,
      images: productsTable.images,
      categoryId: productsTable.categoryId,
      categoryName: categoriesTable.name,
      createdAt: productsTable.createdAt,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(where)
    .orderBy(order)
    .limit(limit)
    .offset(offset);

  const [{ total }] = await db.select({ total: count() }).from(productsTable).where(where);

  const products = rows.map((r) => ({
    id: r.id,
    name: r.name,
    price: parseFloat(String(r.price)),
    stockQuantity: r.stockQuantity,
    image: Array.isArray(r.images) ? (r.images as string[])[0] ?? null : null,
    category: r.categoryName ? { id: r.categoryId, name: r.categoryName } : null,
    createdAt: r.createdAt,
  }));

  return { products, total: Number(total), page, limit };
}

export async function getPublicProduct(tenantId: string, productId: string) {
  const [row] = await db
    .select({
      product: productsTable,
      categoryName: categoriesTable.name,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(
      and(
        eq(productsTable.id, productId),
        eq(productsTable.tenantId, tenantId),
        eq(productsTable.active, true)
      )
    );

  if (!row) throw mkErr("Produto não encontrado.", "NOT_FOUND", 404);

  return {
    id: row.product.id,
    name: row.product.name,
    description: row.product.description,
    price: parseFloat(String(row.product.price)),
    stockQuantity: row.product.stockQuantity,
    images: Array.isArray(row.product.images) ? (row.product.images as string[]) : [],
    category: row.categoryName ? { id: row.product.categoryId, name: row.categoryName } : null,
  };
}

export async function listPublicCategories(tenantId: string) {
  return db
    .select({ id: categoriesTable.id, name: categoriesTable.name, description: categoriesTable.description })
    .from(categoriesTable)
    .where(and(eq(categoriesTable.tenantId, tenantId), eq(categoriesTable.active, true)))
    .orderBy(categoriesTable.name);
}
