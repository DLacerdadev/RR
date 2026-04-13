import "express";

declare module "express" {
  interface Request {
    user?: {
      id: string;
      email: string;
      role: string;
      tenantId: string | null;
    };
    tenantId?: string | null;
  }
}
