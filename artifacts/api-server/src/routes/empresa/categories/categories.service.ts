import { eq, and, count } from "drizzle-orm";
import { db, categoriesTable, productsTable } from "@workspace/db";

function mkErr(message: string, code: string, status: number) {
  return Object.assign(new Error(message), { code, status });
}

export async function listCategories(tenantId: string, active?: boolean) {
  const conditions = [eq(categoriesTable.tenantId, tenantId)];
  if (active !== undefined) conditions.push(eq(categoriesTable.active, active));

  const rows = await db
    .select()
    .from(categoriesTable)
    .where(and(...conditions))
    .orderBy(categoriesTable.name);

  const productCounts = await db
    .select({ categoryId: productsTable.categoryId, total: count() })
    .from(productsTable)
    .where(and(eq(productsTable.tenantId, tenantId), eq(productsTable.active, true)))
    .groupBy(productsTable.categoryId);

  const countMap = new Map(productCounts.map((r) => [r.categoryId, r.total]));

  return rows.map((c) => ({ ...c, totalProducts: Number(countMap.get(c.id) ?? 0) }));
}

export async function createCategory(tenantId: string, data: { name: string; description?: string }) {
  if (!data.name || data.name.trim().length === 0) {
    throw mkErr("O nome é obrigatório.", "MISSING_NAME", 400);
  }

  const [existing] = await db
    .select()
    .from(categoriesTable)
    .where(and(eq(categoriesTable.tenantId, tenantId), eq(categoriesTable.name, data.name.trim())));

  if (existing) {
    throw mkErr("Já existe uma categoria com esse nome.", "DUPLICATE_NAME", 409);
  }

  const [cat] = await db
    .insert(categoriesTable)
    .values({ tenantId, name: data.name.trim(), description: data.description })
    .returning();

  return cat;
}

export async function updateCategory(tenantId: string, id: string, data: { name?: string; description?: string; active?: boolean }) {
  const [cat] = await db
    .select()
    .from(categoriesTable)
    .where(and(eq(categoriesTable.id, id), eq(categoriesTable.tenantId, tenantId)));

  if (!cat) throw mkErr("Categoria não encontrada.", "NOT_FOUND", 404);

  if (data.name && data.name.trim() !== cat.name) {
    const [dup] = await db
      .select()
      .from(categoriesTable)
      .where(and(eq(categoriesTable.tenantId, tenantId), eq(categoriesTable.name, data.name.trim())));
    if (dup) throw mkErr("Já existe uma categoria com esse nome.", "DUPLICATE_NAME", 409);
  }

  const [updated] = await db
    .update(categoriesTable)
    .set({
      ...(data.name !== undefined && { name: data.name.trim() }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.active !== undefined && { active: data.active }),
    })
    .where(and(eq(categoriesTable.id, id), eq(categoriesTable.tenantId, tenantId)))
    .returning();

  return updated;
}

export async function deleteCategory(tenantId: string, id: string) {
  const [cat] = await db
    .select()
    .from(categoriesTable)
    .where(and(eq(categoriesTable.id, id), eq(categoriesTable.tenantId, tenantId)));

  if (!cat) throw mkErr("Categoria não encontrada.", "NOT_FOUND", 404);

  const [{ total }] = await db
    .select({ total: count() })
    .from(productsTable)
    .where(and(eq(productsTable.categoryId, id), eq(productsTable.active, true)));

  if (Number(total) > 0) {
    throw mkErr(
      `Não é possível desativar: existem ${total} produto(s) ativo(s) vinculado(s) a esta categoria.`,
      "HAS_ACTIVE_PRODUCTS",
      400
    );
  }

  const [updated] = await db
    .update(categoriesTable)
    .set({ active: false })
    .where(and(eq(categoriesTable.id, id), eq(categoriesTable.tenantId, tenantId)))
    .returning();

  return updated;
}
