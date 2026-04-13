import { eq } from "drizzle-orm";
import { db, tenantsTable, usersTable } from "@workspace/db";
import { hashPassword } from "../../../utils/hash.js";

function userToPublic(user: typeof usersTable.$inferSelect) {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

export async function listTenantUsers(tenantId: string) {
  const [tenant] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.id, tenantId));

  if (!tenant) {
    throw Object.assign(new Error("Empresa não encontrada."), { code: "NOT_FOUND", status: 404 });
  }

  const users = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.tenantId, tenantId));

  return users.map(userToPublic);
}

export async function createTenantUser(tenantId: string, data: {
  name: string;
  email: string;
  password: string;
  role: "admin_empresa" | "cliente";
}) {
  const [tenant] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.id, tenantId));

  if (!tenant) {
    throw Object.assign(new Error("Empresa não encontrada."), { code: "NOT_FOUND", status: 404 });
  }

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, data.email));

  if (existing) {
    throw Object.assign(new Error("E-mail já cadastrado."), { code: "EMAIL_IN_USE", status: 409 });
  }

  const passwordHash = await hashPassword(data.password);

  const [user] = await db
    .insert(usersTable)
    .values({
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role,
      tenantId,
      active: true,
    })
    .returning();

  return userToPublic(user);
}

export async function updateUser(userId: string, data: {
  name?: string;
  role?: string;
  active?: boolean;
}) {
  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId));

  if (!existing) {
    throw Object.assign(new Error("Usuário não encontrado."), { code: "NOT_FOUND", status: 404 });
  }

  const [user] = await db
    .update(usersTable)
    .set(data)
    .where(eq(usersTable.id, userId))
    .returning();

  return userToPublic(user);
}
