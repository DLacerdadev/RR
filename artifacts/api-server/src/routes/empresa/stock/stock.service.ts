import { eq, and, lte, count, sum, sql } from "drizzle-orm";
import { db, productsTable, categoriesTable } from "@workspace/db";

function parseProduct(p: typeof productsTable.$inferSelect) {
  return { ...p, price: parseFloat(String(p.price)) };
}

export async function getStockSummary(tenantId: string) {
  const rows = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.tenantId, tenantId));

  const total_products = rows.length;
  const total_active = rows.filter((r) => r.active).length;
  const low_stock = rows.filter((r) => r.active && r.stockQuantity > 0 && r.stockQuantity <= 5).length;
  const out_of_stock = rows.filter((r) => r.active && r.stockQuantity === 0).length;
  const total_stock_value = rows
    .filter((r) => r.active)
    .reduce((acc, r) => acc + parseFloat(String(r.price)) * r.stockQuantity, 0);

  return {
    total_products,
    total_active,
    low_stock,
    out_of_stock,
    total_stock_value: Math.round(total_stock_value * 100) / 100,
  };
}

export async function getLowStockProducts(tenantId: string, threshold = 5) {
  const rows = await db
    .select({
      id: productsTable.id,
      name: productsTable.name,
      sku: productsTable.sku,
      price: productsTable.price,
      stockQuantity: productsTable.stockQuantity,
      active: productsTable.active,
      images: productsTable.images,
      categoryName: categoriesTable.name,
    })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(
      and(
        eq(productsTable.tenantId, tenantId),
        eq(productsTable.active, true),
        lte(productsTable.stockQuantity, threshold)
      )
    )
    .orderBy(productsTable.stockQuantity);

  return rows.map((r) => ({
    ...r,
    price: parseFloat(String(r.price)),
    category: r.categoryName ? { name: r.categoryName } : null,
  }));
}
