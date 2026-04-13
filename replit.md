# Workspace — ERP SaaS Multi-tenant

## Visão Geral

ERP SaaS multi-tenant para empresas que vendem produtos. Sprint 1 implementada: fundação técnica completa.

### 3 camadas de usuários
- **super_admin** — Gerencia todas as empresas e usuários da plataforma
- **admin_empresa** — Gerencia sua empresa (sprints futuras)
- **cliente** — Acessa a loja (sprints futuras)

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

## Rotas do Frontend

- `/login` — Tela de login, redireciona por role
- `/admin/dashboard` — Dashboard Super Admin
- `/admin/empresas` — Listagem de empresas com toggle ativo/inativo
- `/admin/empresas/nova` — Criar nova empresa (slug auto-gerado)
- `/admin/empresas/:id` — Detalhes da empresa + criar usuários
- `/empresa/dashboard` — Placeholder Admin Empresa
- `/loja` — Placeholder Cliente

## Isolamento Multi-tenant

**Regra crítica**: toda query inclui `WHERE tenant_id = ?` via middleware `tenantScope`.
- Super Admin: pode acessar qualquer tenant via query param `?tenantId=`
- Usuários comuns: restritos ao próprio tenant_id

## Estrutura de Arquivos

```
artifacts/api-server/src/
├── middlewares/
│   ├── authenticate.ts   # Valida JWT, injeta req.user
│   ├── authorize.ts      # Verifica role
│   └── tenantScope.ts    # Injeta req.tenantId
├── routes/
│   ├── auth/             # Registro, login, refresh, logout, /me
│   └── admin/
│       ├── tenants/      # CRUD de empresas
│       └── users/        # Gestão de usuários
├── utils/
│   ├── jwt.ts            # Sign/verify tokens
│   └── hash.ts           # bcrypt hash/compare
└── seed.ts               # Seed inicial executado no startup

lib/db/src/schema/
├── tenants.ts            # Tabela tenants
├── users.ts              # Tabela users (com check role)
└── refresh_tokens.ts     # Tabela refresh_tokens (revogação)

artifacts/erp-frontend/src/
├── hooks/useAuth.ts       # Hook de autenticação
├── lib/api-config.ts      # Configuração do token JWT no fetch
├── components/
│   ├── ProtectedRoute.tsx
│   └── AdminLayout.tsx
└── pages/
    ├── Login.tsx
    ├── admin/Dashboard.tsx
    ├── admin/Empresas.tsx
    ├── admin/NovaEmpresa.tsx
    ├── admin/EmpresaDetail.tsx
    ├── empresa/Dashboard.tsx
    └── Loja.tsx
```

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Variáveis de Ambiente

- `DATABASE_URL` — Connection string PostgreSQL
- `JWT_SECRET` — Segredo para access tokens (512 bits, base64url)
- `JWT_REFRESH_SECRET` — Segredo para refresh tokens (512 bits, base64url)
- `JWT_EXPIRES_IN` — Expiração access token (padrão: 1h)
- `JWT_REFRESH_EXPIRES_IN` — Expiração refresh token (padrão: 7d)
- `SESSION_SECRET` — Segredo de sessão

## Próximas Sprints

- Sprint 2: Módulo de Estoque
- Sprint 3: Módulo Financeiro
- Sprint 4: Módulo de Pedidos / Loja do Cliente
