# Workspace — ERP SaaS Multi-tenant

## Visão Geral

ERP SaaS multi-tenant para empresas que vendem produtos. Sprints 1, 2 e 3 implementadas.

### 3 camadas de usuários
- **super_admin** — Gerencia todas as empresas e usuários da plataforma
- **admin_empresa** — Gerencia produtos, estoque e categorias da sua empresa
- **cliente** — Acessa a loja pública de uma empresa via slug

## Stack Técnica

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Autenticação**: JWT (jsonwebtoken) com access token (1h) + refresh token (7d)
- **Hash de senha**: bcryptjs (salt rounds: 12)
- **Validação**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + React Query

## Credenciais Seed

- **Super Admin**: admin@erp.com / Admin@123
- **Admin Empresa**: admin@empresa-teste.com / Admin@123
- **Cliente Teste**: cliente@empresa-teste.com / Cliente@123
- **Empresa de teste**: slug = `empresa-teste`

## Rotas da API

### Auth
- `POST /api/auth/register` — Registrar cliente
- `POST /api/auth/login` — Login
- `POST /api/auth/refresh` — Renovar access token
- `POST /api/auth/logout` — Logout (invalida refresh token)
- `GET /api/auth/me` — Usuário atual (autenticado)

### Admin (super_admin only)
- `GET /api/admin/tenants` — Listar empresas (paginado, filtro active)
- `POST /api/admin/tenants` — Criar empresa
- `GET /api/admin/tenants/:id` — Detalhes da empresa + usuários
- `PATCH /api/admin/tenants/:id` — Atualizar empresa (name, active)
- `DELETE /api/admin/tenants/:id` — Soft delete (marca active=false)
- `GET /api/admin/tenants/:tenantId/users` — Listar usuários de empresa
- `POST /api/admin/tenants/:tenantId/users` — Criar usuário para empresa
- `PATCH /api/admin/users/:userId` — Atualizar qualquer usuário

### Empresa (admin_empresa only)
- `GET /api/empresa/categories` — Listar categorias (filtro active)
- `POST /api/empresa/categories` — Criar categoria
- `PATCH /api/empresa/categories/:id` — Atualizar categoria
- `DELETE /api/empresa/categories/:id` — Soft delete (falha se tiver produtos ativos)
- `GET /api/empresa/products` — Listar produtos (paginado, filtros: category_id, active, search, order_by)
- `POST /api/empresa/products` — Criar produto (gera stock_movement se estoque > 0)
- `GET /api/empresa/products/:id` — Detalhe produto + histórico movimentações
- `PATCH /api/empresa/products/:id` — Atualizar produto (não inclui estoque)
- `DELETE /api/empresa/products/:id` — Soft delete
- `PATCH /api/empresa/products/:id/stock` — Ajustar estoque (transaction atômica)
- `GET /api/empresa/stock/summary` — Resumo do estoque
- `GET /api/empresa/stock/low` — Produtos com estoque baixo (threshold configurável)

### Loja Pública (sem autenticação)
- `GET /api/loja/:tenantSlug/products` — Catálogo público (produtos ativos)
- `GET /api/loja/:tenantSlug/products/:productId` — Detalhe público do produto
- `GET /api/loja/:tenantSlug/categories` — Categorias ativas da loja
- `POST /api/loja/:tenantSlug/register` — Registro de cliente
- `POST /api/loja/:tenantSlug/login` — Login do cliente
- `GET /api/loja/me` — Perfil do cliente (autenticado: cliente)
- `PATCH /api/loja/me` — Atualizar perfil do cliente

### Carrinho (cliente autenticado)
- `GET /api/loja/cart` — Ver carrinho atual
- `POST /api/loja/cart/items` — Adicionar item ao carrinho
- `PATCH /api/loja/cart/items/:productId` — Atualizar quantidade
- `DELETE /api/loja/cart/items/:productId` — Remover item
- `DELETE /api/loja/cart` — Esvaziar carrinho
- `POST /api/loja/cart/checkout` — Finalizar compra (transação atômica)

### Pedidos — Cliente (autenticado: cliente)
- `GET /api/loja/orders` — Meus pedidos (paginado)
- `GET /api/loja/orders/:orderId` — Detalhe do pedido

### Pedidos — Admin (admin_empresa)
- `GET /api/empresa/orders/summary` — Resumo de pedidos (cards KPI)
- `GET /api/empresa/orders` — Listar pedidos (filtros: status, search, date range)
- `GET /api/empresa/orders/:orderId` — Detalhe completo do pedido
- `PATCH /api/empresa/orders/:orderId/status` — Atualizar status (máquina de estados)

## Rotas do Frontend

- `/login` — Tela de login, redireciona por role
- `/admin/dashboard` — Dashboard Super Admin
- `/admin/empresas` — Listagem de empresas
- `/admin/empresas/nova` — Criar nova empresa
- `/admin/empresas/:id` — Detalhes da empresa + criar usuários
- `/empresa/dashboard` — Dashboard Admin Empresa
- `/empresa/produtos` — Listagem de produtos com filtros e badges de estoque
- `/empresa/produtos/novo` — Criar produto
- `/empresa/produtos/:id/editar` — Editar produto + histórico de movimentações
- `/empresa/produtos/:id/estoque` — Ajustar estoque (preview em tempo real)
- `/empresa/estoque` — Dashboard de estoque (resumo + produtos com estoque baixo)
- `/empresa/categorias` — CRUD de categorias
- `/empresa/pedidos` — Gestão de pedidos (filtros, cards KPI, tabela)
- `/empresa/pedidos/:orderId` — Detalhe + atualização de status do pedido
- `/loja/:slug` — Loja pública da empresa (catálogo, busca, filtro)
- `/loja/:slug/produto/:id` — Detalhe público do produto + Adicionar ao Carrinho
- `/loja/:slug/login` — Login do cliente na loja
- `/loja/:slug/registro` — Registro do cliente na loja
- `/loja/:slug/carrinho` — Carrinho de compras + checkout
- `/loja/:slug/pedidos` — Meus pedidos (histórico do cliente)
- `/loja/:slug/pedidos/:orderId` — Detalhe do pedido + timeline de status

## Isolamento Multi-tenant

**Regra crítica**: toda query inclui `WHERE tenant_id = ?` via middleware `tenantScope`.
- Admin Empresa: queries sempre filtradas pelo tenant_id do usuário logado
- Loja pública: filtrada pelo slug → tenant_id do tenant
- Super Admin: pode acessar qualquer tenant

## Banco de Dados — Tabelas

- `tenants` — Empresas/tenants
- `users` — Usuários (super_admin, admin_empresa, cliente)
- `refresh_tokens` — Tokens de refresh (revogação)
- `categories` — Categorias de produtos (por tenant)
- `products` — Produtos (por tenant, com preço DECIMAL, estoque INTEGER)
- `stock_movements` — Histórico de movimentações de estoque (entrada/saida/ajuste)
- `carts` — Carrinho de compras (1 por usuário+tenant, UNIQUE constraint)
- `cart_items` — Itens do carrinho (com quantity)
- `orders` — Pedidos finalizados (com status e máquina de estados)
- `order_items` — Itens dos pedidos (snapshot do preço no momento da compra)

## Regras de Negócio Críticas

- Estoque nunca negativo: CHECK constraint no banco + validação na service
- Ajuste de estoque é ATÔMICO: usa transaction (update product + insert movement)
- SKU único por tenant
- Soft delete em categorias falha se houver produtos ativos vinculados
- Preço armazenado como DECIMAL(10,2)
- Checkout é ATÔMICO: reserva estoque + cria pedido + limpa carrinho (FOR UPDATE lock)
- Máquina de estados dos pedidos: pendente→pago/cancelado, pago→em_separacao/cancelado, em_separacao→enviado/cancelado, enviado→entregue
- Cancelamento de pedido RESTAURA estoque (stock_movements do tipo `entrada`)
- Preço dos order_items é snapshot (não muda se produto for atualizado)

## Estrutura de Arquivos

```
artifacts/api-server/src/
├── middlewares/
│   ├── authenticate.ts   # Valida JWT, injeta req.user
│   ├── authorize.ts      # Verifica role
│   └── tenantScope.ts    # Injeta req.tenantId
├── routes/
│   ├── auth/             # Registro, login, refresh, logout, /me
│   ├── admin/            # tenants + users (super_admin)
│   ├── empresa/          # categories + products + stock (admin_empresa)
│   └── loja/             # catalog (público) + cliente (público)
├── utils/
│   ├── jwt.ts            # signAccessToken/signRefreshToken/verify*
│   └── hash.ts           # bcrypt hash/compare
└── seed.ts               # Seed executado no startup (idempotente)

lib/db/src/schema/
├── tenants.ts
├── users.ts
├── refresh_tokens.ts
├── categories.ts
├── products.ts
└── stock_movements.ts

artifacts/erp-frontend/src/
├── hooks/use-auth.tsx     # Estado de autenticação (síncrono via localStorage)
├── lib/api-config.ts      # Token getter para o fetch do API client
├── components/
│   ├── protected-route.tsx
│   └── layouts/
│       ├── admin-layout.tsx   # Layout super_admin com sidebar
│       └── empresa-layout.tsx # Layout admin_empresa com sidebar
└── pages/
    ├── login.tsx
    ├── admin/            # Super Admin pages
    ├── empresa/          # Admin Empresa pages
    │   ├── dashboard.tsx
    │   ├── estoque.tsx
    │   ├── categorias.tsx
    │   └── produtos/
    │       ├── index.tsx
    │       ├── novo.tsx
    │       └── [id]/
    │           ├── editar.tsx
    │           └── estoque.tsx
    └── loja/[slug]/      # Loja pública
        ├── index.tsx
        ├── login.tsx
        ├── registro.tsx
        └── produto/[id].tsx
```

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerar hooks e schemas Zod
- `pnpm --filter @workspace/db run push` — push DB schema (dev only)
- `pnpm --filter @workspace/api-server run dev` — rodar API localmente

## Variáveis de Ambiente

- `DATABASE_URL` — Connection string PostgreSQL
- `JWT_SECRET` — Segredo para access tokens
- `JWT_REFRESH_SECRET` — Segredo para refresh tokens
- `JWT_EXPIRES_IN` — Expiração access token (padrão: 1h)
- `JWT_REFRESH_EXPIRES_IN` — Expiração refresh token (padrão: 7d)
- `SESSION_SECRET` — Segredo de sessão

## Próximas Sprints

- Sprint 4: Módulo Financeiro (faturamento, NF-e, relatórios)
