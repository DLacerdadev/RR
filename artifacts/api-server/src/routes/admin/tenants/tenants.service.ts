import { eq, count, and, type SQL } from "drizzle-orm";
import { db, tenantsTable, usersTable } from "@workspace/db";

function userToPublic(user: typeof usersTable.$inferSelect) {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

export async function listTenants(params: { page: number; limit: number; active?: boolean }) {
  const { page, limit, active } = params;
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [];
  if (active !== undefined) {
    conditions.push(eq(tenantsTable.active, active));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const tenantsQuery = await db
    .select()
    .from(tenantsTable)
    .where(whereClause)
    .limit(limit)
    .offset(offset)
    .orderBy(tenantsTable.createdAt);

  // Contar usuários por tenant
  const userCounts = await db
    .select({ tenantId: usersTable.tenantId, count: count() })
    .from(usersTable)
    .groupBy(usersTable.tenantId);

  const countMap = new Map(userCounts.map((r) => [r.tenantId, r.count]));

  const tenants = tenantsQuery.map((t) => ({
    ...t,
    totalUsers: countMap.get(t.id) ?? 0,
  }));

  const [{ value: total }] = await db
    .select({ value: count() })
    .from(tenantsTable)
    .where(whereClause);

  return { tenants, total: Number(total), page, limit };
}

export async function createTenant(data: { name: string; slug: string }) {
  // Valida o slug
  if (!/^[a-z0-9-]+$/.test(data.slug)) {
    throw Object.assign(new Error("Slug deve conter apenas letras minúsculas, números e hífens."), {
      code: "INVALID_SLUG", status: 400,
    });
  }

  if (data.slug.length > 100) {
    throw Object.assign(new Error("Slug deve ter no máximo 100 caracteres."), {
      code: "INVALID_SLUG", status: 400,
    });
  }

  const [existing] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.slug, data.slug));

  if (existing) {
    throw Object.assign(new Error("Slug já em uso."), { code: "SLUG_IN_USE", status: 409 });
  }

  const [tenant] = await db
    .insert(tenantsTable)
    .values({ name: data.name, slug: data.slug })
    .returning();

  return { ...tenant, totalUsers: 0 };
}

export async function getTenant(id: string) {
  const [tenant] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.id, id));

  if (!tenant) {
    throw Object.assign(new Error("Empresa não encontrada."), { code: "NOT_FOUND", status: 404 });
  }

  const users = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.tenantId, id));

  return {
    ...tenant,
    users: users.map(userToPublic),
  };
}

export async function updateTenant(id: string, data: { name?: string; active?: boolean }) {
  const [existing] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.id, id));

  if (!existing) {
    throw Object.assign(new Error("Empresa não encontrada."), { code: "NOT_FOUND", status: 404 });
  }

  const [tenant] = await db
    .update(tenantsTable)
    .set(data)
    .where(eq(tenantsTable.id, id))
    .returning();

  const [{ value: totalUsers }] = await db
    .select({ value: count() })
    .from(usersTable)
    .where(eq(usersTable.tenantId, id));

  return { ...tenant, totalUsers: Number(totalUsers) };
}

export async function softDeleteTenant(id: string) {
  const [existing] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.id, id));

  if (!existing) {
    throw Object.assign(new Error("Empresa não encontrada."), { code: "NOT_FOUND", status: 404 });
  }

  // Soft delete: apenas marca como inativo
  await db
    .update(tenantsTable)
    .set({ active: false })
    .where(eq(tenantsTable.id, id));
}
