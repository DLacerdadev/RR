import { db, tenantsTable, usersTable, categoriesTable, productsTable, stockMovementsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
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

  // 4. Categorias Sprint 2
  const categoryNames = ["Eletrônicos", "Vestuário", "Alimentos"];
  const categoryMap: Record<string, string> = {};

  for (const catName of categoryNames) {
    const [existing] = await db
      .select()
      .from(categoriesTable)
      .where(and(eq(categoriesTable.tenantId, tenant.id), eq(categoriesTable.name, catName)));

    if (!existing) {
      const [cat] = await db
        .insert(categoriesTable)
        .values({ tenantId: tenant.id, name: catName, active: true })
        .returning();
      categoryMap[catName] = cat.id;
      console.log(`✓ Categoria criada: ${catName}`);
    } else {
      categoryMap[catName] = existing.id;
      console.log(`✓ Categoria já existe: ${catName}`);
    }
  }

  // 5. Produtos Sprint 2
  const seedProducts = [
    // Eletrônicos
    { name: "Smartphone Galaxy A55", sku: "SGAL-A55", price: "2499.90", stock: 15, category: "Eletrônicos", description: "Smartphone Samsung Galaxy A55 5G 256GB" },
    { name: "Notebook Dell Inspiron", sku: "DELL-INS-15", price: "3799.00", stock: 8, category: "Eletrônicos", description: "Notebook Dell Inspiron 15 polegadas i5 16GB" },
    { name: "Fone Bluetooth Sony WH", sku: "SONY-WH1000", price: "1199.00", stock: 3, category: "Eletrônicos", description: "Fone de ouvido Sony WH-1000XM5 com cancelamento de ruído" },
    { name: "Smartwatch Xiaomi Mi", sku: "XIAO-MI8", price: "299.90", stock: 5, category: "Eletrônicos", description: "Smartwatch Xiaomi Mi Band 8" },
    // Vestuário
    { name: "Camiseta Polo Masculina", sku: "POLO-M-G", price: "89.90", stock: 30, category: "Vestuário", description: "Camiseta polo masculina tamanho G" },
    { name: "Jeans Skinny Feminino", sku: "JEAN-F-38", price: "149.90", stock: 12, category: "Vestuário", description: "Calça jeans skinny feminina tamanho 38" },
    { name: "Tênis Running Nike", sku: "NIKE-RUN-42", price: "349.90", stock: 0, category: "Vestuário", description: "Tênis Nike Running masculino tamanho 42" },
    // Alimentos
    { name: "Café Gourmet 500g", sku: "CAFE-GOUR-500", price: "32.90", stock: 0, category: "Alimentos", description: "Café gourmet torrado e moído 500g" },
    { name: "Azeite Extra Virgem 500ml", sku: "AZEI-EV-500", price: "28.50", stock: 2, category: "Alimentos", description: "Azeite de oliva extra virgem 500ml" },
    { name: "Granola Natural 400g", sku: "GRAN-NAT-400", price: "19.90", stock: 25, category: "Alimentos", description: "Granola natural com frutas e sementes 400g" },
  ];

  for (const prod of seedProducts) {
    const [existing] = await db
      .select()
      .from(productsTable)
      .where(and(eq(productsTable.tenantId, tenant.id), eq(productsTable.sku, prod.sku)));

    if (!existing) {
      const [created] = await db
        .insert(productsTable)
        .values({
          tenantId: tenant.id,
          categoryId: categoryMap[prod.category],
          name: prod.name,
          description: prod.description,
          price: prod.price,
          stockQuantity: prod.stock,
          sku: prod.sku,
          images: [],
          active: true,
        })
        .returning();

      if (prod.stock > 0) {
        await db.insert(stockMovementsTable).values({
          tenantId: tenant.id,
          productId: created.id,
          type: "entrada",
          quantity: prod.stock,
          quantityBefore: 0,
          quantityAfter: prod.stock,
          reason: "Estoque inicial (seed)",
        });
      }

      console.log(`✓ Produto criado: ${prod.name} (estoque: ${prod.stock})`);
    } else {
      console.log(`✓ Produto já existe: ${prod.name}`);
    }
  }

  // 6. Cliente de teste
  const clienteEmail = "cliente@empresa-teste.com";
  const [existingCliente] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, clienteEmail));

  if (!existingCliente) {
    const passwordHash = await hashPassword("Cliente@123");
    await db.insert(usersTable).values({
      name: "João Cliente",
      email: clienteEmail,
      passwordHash,
      role: "cliente",
      tenantId: tenant.id,
      active: true,
    });
    console.log("✓ Cliente criado: cliente@empresa-teste.com / Cliente@123");
  } else {
    console.log("✓ Cliente já existe");
  }
}
