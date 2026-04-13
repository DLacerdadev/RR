import { Router, type IRouter } from "express";
import { authenticate } from "../../../middlewares/authenticate.js";
import { authorize } from "../../../middlewares/authorize.js";
import { listTenants, createTenant, getTenant, updateTenant, softDeleteTenant } from "./tenants.service.js";

const router: IRouter = Router();

const superAdmin = [authenticate, authorize("super_admin")];

// GET /api/admin/tenants
router.get("/admin/tenants", ...superAdmin, async (req, res): Promise<void> => {
  const page = parseInt((req.query.page as string) ?? "1", 10) || 1;
  const limit = parseInt((req.query.limit as string) ?? "20", 10) || 20;
  const activeParam = req.query.active as string | undefined;
  const active = activeParam !== undefined ? activeParam === "true" : undefined;

  const result = await listTenants({ page, limit, active });
  res.json({ success: true, data: result });
});

// POST /api/admin/tenants
router.post("/admin/tenants", ...superAdmin, async (req, res): Promise<void> => {
  const { name, slug } = req.body;

  if (!name || !slug) {
    res.status(400).json({ success: false, error: "Campos obrigatórios: name, slug.", code: "MISSING_FIELDS" });
    return;
  }

  try {
    const tenant = await createTenant({ name, slug });
    res.status(201).json({ success: true, data: tenant });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// GET /api/admin/tenants/:id
router.get("/admin/tenants/:id", ...superAdmin, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  try {
    const tenant = await getTenant(id);
    res.json({ success: true, data: tenant });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// PATCH /api/admin/tenants/:id
router.patch("/admin/tenants/:id", ...superAdmin, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { name, active } = req.body;

  try {
    const tenant = await updateTenant(id, { name, active });
    res.json({ success: true, data: tenant });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// DELETE /api/admin/tenants/:id (soft delete)
router.delete("/admin/tenants/:id", ...superAdmin, async (req, res): Promise<void> => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  try {
    await softDeleteTenant(id);
    res.json({ success: true, message: "Empresa desativada com sucesso." });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

export default router;
