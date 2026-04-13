import type { Request, Response, NextFunction } from "express";

export function authorize(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: "Não autenticado.", code: "UNAUTHORIZED" });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ success: false, error: "Acesso negado. Permissão insuficiente.", code: "FORBIDDEN" });
      return;
    }

    next();
  };
}
