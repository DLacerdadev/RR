import type { Request, Response, NextFunction } from "express";

// Middleware que injeta o tenantId correto na request.
// Super Admin pode sobrescrever via query/body.
// Usuários comuns ficam restritos ao próprio tenant.
export function tenantScope(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ success: false, error: "Não autenticado.", code: "UNAUTHORIZED" });
    return;
  }

  if (req.user.role === "super_admin") {
    // Super admin pode acessar qualquer tenant via query param ou body
    const overrideTenant = (req.query.tenantId as string) ?? req.body?.tenantId;
    req.tenantId = overrideTenant ?? null;
  } else {
    // Usuários comuns ficam restritos ao próprio tenant
    req.tenantId = req.user.tenantId;
  }

  next();
}
