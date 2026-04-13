// Seed inicial: cria Super Admin, 1 empresa de teste e 1 admin da empresa
import { db, tenantsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword } from "./utils/hash.js";

export async function runSeed() {
  // 1. Cria o Super Admin (se não existir)
  const superAdminEmail = "admin@erp.com";
  const [existingAdmin] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, superAdminEmail));

  if (!existingAdmin) {
    const passwordHash = await hashPassword("Admin@123");
    await db.insert(usersTable).values({
      name: "Super Admin",
      email: superAdminEmail,
      passwordHash,
      role: "super_admin",
      tenantId: null,
      active: true,
    });
    console.log("✓ Super Admin criado: admin@erp.com / Admin@123");
  } else {
    console.log("✓ Super Admin já existe");
  }

  // 2. Cria empresa de teste (se não existir)
  const testSlug = "empresa-teste";
  let [tenant] = await db
    .select()
    .from(tenantsTable)
    .where(eq(tenantsTable.slug, testSlug));

  if (!tenant) {
    [tenant] = await db
      .insert(tenantsTable)
      .values({ name: "Empresa Teste", slug: testSlug, active: true })
      .returning();
    console.log("✓ Empresa de teste criada: empresa-teste");
  } else {
    console.log("✓ Empresa de teste já existe");
  }

  // 3. Cria admin da empresa (se não existir)
  const adminEmpresaEmail = "admin@empresa-teste.com";
  const [existingEmpresaAdmin] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, adminEmpresaEmail));

  if (!existingEmpresaAdmin) {
    const passwordHash = await hashPassword("Admin@123");
    await db.insert(usersTable).values({
      name: "Admin Empresa Teste",
      email: adminEmpresaEmail,
      passwordHash,
      role: "admin_empresa",
      tenantId: tenant.id,
      active: true,
    });
    console.log("✓ Admin da empresa criado: admin@empresa-teste.com / Admin@123");
  } else {
    console.log("✓ Admin da empresa já existe");
  }
}
