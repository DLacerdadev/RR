import { eq, and } from "drizzle-orm";
import { db, tenantsTable, usersTable } from "@workspace/db";
import { hashPassword, comparePassword } from "../../../utils/hash.js";
import { signAccessToken, signRefreshToken } from "../../../utils/jwt.js";
import { refreshTokensTable } from "@workspace/db";

function mkErr(message: string, code: string, status: number) {
  return Object.assign(new Error(message), { code, status });
}

function userToPublic(user: typeof usersTable.$inferSelect) {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

async function getTenantBySlug(slug: string) {
  const [tenant] = await db
    .select()
    .from(tenantsTable)
    .where(and(eq(tenantsTable.slug, slug), eq(tenantsTable.active, true)));
  if (!tenant) throw mkErr("Loja não encontrada ou inativa.", "NOT_FOUND", 404);
  return tenant;
}

export async function registerCliente(
  tenantSlug: string,
  data: { name: string; email: string; password: string }
) {
  if (!data.name || !data.email || !data.password) {
    throw mkErr("Campos obrigatórios: name, email, password.", "MISSING_FIELDS", 400);
  }
  if (data.password.length < 6) {
    throw mkErr("A senha deve ter pelo menos 6 caracteres.", "WEAK_PASSWORD", 400);
  }

  const tenant = await getTenantBySlug(tenantSlug);

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, data.email.toLowerCase()));

  if (existing) throw mkErr("E-mail já cadastrado.", "DUPLICATE_EMAIL", 409);

  const passwordHash = await hashPassword(data.password);
  const [user] = await db
    .insert(usersTable)
    .values({
      tenantId: tenant.id,
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      role: "cliente",
      active: true,
    })
    .returning();

  const payload = { id: user.id, email: user.email, role: user.role, tenantId: user.tenantId };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.insert(refreshTokensTable).values({ token: refreshToken, userId: user.id, expiresAt });

  return { accessToken, refreshToken, user: userToPublic(user) };
}

export async function loginCliente(
  tenantSlug: string,
  data: { email: string; password: string }
) {
  const tenant = await getTenantBySlug(tenantSlug);

  const [user] = await db
    .select()
    .from(usersTable)
    .where(
      and(
        eq(usersTable.email, data.email.toLowerCase()),
        eq(usersTable.tenantId, tenant.id),
        eq(usersTable.role, "cliente"),
        eq(usersTable.active, true)
      )
    );

  if (!user) throw mkErr("Credenciais inválidas.", "INVALID_CREDENTIALS", 401);

  const valid = await comparePassword(data.password, user.passwordHash);
  if (!valid) throw mkErr("Credenciais inválidas.", "INVALID_CREDENTIALS", 401);

  const payload = { id: user.id, email: user.email, role: user.role, tenantId: user.tenantId };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.insert(refreshTokensTable).values({ token: refreshToken, userId: user.id, expiresAt });

  return { accessToken, refreshToken, user: userToPublic(user) };
}

export async function getClienteProfile(userId: string) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) throw mkErr("Usuário não encontrado.", "NOT_FOUND", 404);
  return userToPublic(user);
}

export async function updateClienteProfile(
  userId: string,
  data: { name?: string; password?: string; currentPassword?: string }
) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) throw mkErr("Usuário não encontrado.", "NOT_FOUND", 404);

  const updateData: Partial<typeof usersTable.$inferInsert> = {};

  if (data.name !== undefined) updateData.name = data.name;

  if (data.password !== undefined) {
    if (!data.currentPassword) throw mkErr("Senha atual obrigatória para alterar a senha.", "MISSING_CURRENT_PASSWORD", 400);
    const valid = await comparePassword(data.currentPassword, user.passwordHash);
    if (!valid) throw mkErr("Senha atual incorreta.", "INVALID_PASSWORD", 401);
    if (data.password.length < 6) throw mkErr("Nova senha deve ter pelo menos 6 caracteres.", "WEAK_PASSWORD", 400);
    updateData.passwordHash = await hashPassword(data.password);
  }

  const [updated] = await db
    .update(usersTable)
    .set(updateData)
    .where(eq(usersTable.id, userId))
    .returning();

  return userToPublic(updated);
}
