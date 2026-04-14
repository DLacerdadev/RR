import { eq } from "drizzle-orm";
import { db, tenantsTable, usersTable, refreshTokensTable } from "@workspace/db";
import { hashPassword, comparePassword } from "../../utils/hash.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../utils/jwt.js";

function userToPublic(user: typeof usersTable.$inferSelect) {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
  tenantSlug: string;
}) {
  // Busca o tenant pelo slug
  const [tenant] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.slug, data.tenantSlug));

  if (!tenant) {
    throw Object.assign(new Error("Empresa não encontrada."), { code: "TENANT_NOT_FOUND", status: 400 });
  }

  if (!tenant.active) {
    throw Object.assign(new Error("Empresa inativa."), { code: "TENANT_INACTIVE", status: 400 });
  }

  // Verifica se email já existe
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
      role: "cliente",
      tenantId: tenant.id,
      active: true,
    })
    .returning();

  const payload = { id: user.id, email: user.email, role: user.role, tenantId: user.tenantId };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // Salva o refresh token
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await db.insert(refreshTokensTable).values({ userId: user.id, token: refreshToken, expiresAt });

  return { accessToken, refreshToken, user: { ...userToPublic(user), tenantSlug: tenant.slug } };
}

export async function loginUser(email: string, password: string) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));

  if (!user || !user.active) {
    throw Object.assign(new Error("Credenciais inválidas."), { code: "INVALID_CREDENTIALS", status: 401 });
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw Object.assign(new Error("Credenciais inválidas."), { code: "INVALID_CREDENTIALS", status: 401 });
  }

  const payload = { id: user.id, email: user.email, role: user.role, tenantId: user.tenantId };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  await db.insert(refreshTokensTable).values({ userId: user.id, token: refreshToken, expiresAt });

  // Inclui tenantSlug para clientes (necessário para redirecionamento no frontend)
  let tenantSlug: string | undefined;
  if (user.tenantId) {
    const [tenant] = await db
      .select({ slug: tenantsTable.slug })
      .from(tenantsTable)
      .where(eq(tenantsTable.id, user.tenantId));
    tenantSlug = tenant?.slug;
  }

  return { accessToken, refreshToken, user: { ...userToPublic(user), tenantSlug } };
}

export async function refreshAccessToken(token: string) {
  // Verifica se o token está no banco e não foi revogado
  const [record] = await db
    .select()
    .from(refreshTokensTable)
    .where(eq(refreshTokensTable.token, token));

  if (!record || record.revoked || record.expiresAt < new Date()) {
    throw Object.assign(new Error("Refresh token inválido ou expirado."), { code: "INVALID_REFRESH_TOKEN", status: 401 });
  }

  // Verifica a assinatura JWT
  const payload = verifyRefreshToken(token);

  const accessToken = signAccessToken({
    id: payload.id,
    email: payload.email,
    role: payload.role,
    tenantId: payload.tenantId,
  });

  return { accessToken };
}

export async function logoutUser(token: string) {
  await db
    .update(refreshTokensTable)
    .set({ revoked: true })
    .where(eq(refreshTokensTable.token, token));
}
