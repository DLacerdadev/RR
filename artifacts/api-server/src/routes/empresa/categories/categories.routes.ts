import { Router, type IRouter } from "express";
import { authenticate } from "../../../middlewares/authenticate.js";
import { authorize } from "../../../middlewares/authorize.js";
import { listCategories, createCategory, updateCategory, deleteCategory } from "./categories.service.js";

const router: IRouter = Router();
const adminEmpresa = [authenticate, authorize("admin_empresa")];

// GET /api/empresa/categories
router.get("/empresa/categories", ...adminEmpresa, async (req, res): Promise<void> => {
  const activeParam = req.query.active as string | undefined;
  const active = activeParam !== undefined ? activeParam === "true" : undefined;
  const tenantId = req.user!.tenantId!;

  const data = await listCategories(tenantId, active);
  res.json({ success: true, data });
});

// POST /api/empresa/categories
router.post("/empresa/categories", ...adminEmpresa, async (req, res): Promise<void> => {
  const { name, description } = req.body;
  const tenantId = req.user!.tenantId!;

  try {
    const data = await createCategory(tenantId, { name, description });
    res.status(201).json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// PATCH /api/empresa/categories/:id
router.patch("/empresa/categories/:id", ...adminEmpresa, async (req, res): Promise<void> => {
  const { id } = req.params;
  const { name, description, active } = req.body;
  const tenantId = req.user!.tenantId!;

  try {
    const data = await updateCategory(tenantId, id, { name, description, active });
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// DELETE /api/empresa/categories/:id (soft delete)
router.delete("/empresa/categories/:id", ...adminEmpresa, async (req, res): Promise<void> => {
  const { id } = req.params;
  const tenantId = req.user!.tenantId!;

  try {
    await deleteCategory(tenantId, id);
    res.json({ success: true, message: "Categoria desativada com sucesso." });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

export default router;
