import { Router, type IRouter } from "express";
import { authenticate } from "../../../middlewares/authenticate.js";
import { authorize } from "../../../middlewares/authorize.js";
import { listProducts, createProduct, getProduct, updateProduct, softDeleteProduct, adjustStock } from "./products.service.js";

const router: IRouter = Router();
const adminEmpresa = [authenticate, authorize("admin_empresa")];

// GET /api/empresa/products
router.get("/empresa/products", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;
  const page = parseInt((req.query.page as string) ?? "1") || 1;
  const limit = parseInt((req.query.limit as string) ?? "20") || 20;
  const categoryId = req.query.category_id as string | undefined;
  const activeParam = req.query.active as string | undefined;
  const active = activeParam !== undefined ? activeParam === "true" : undefined;
  const search = req.query.search as string | undefined;
  const orderBy = req.query.order_by as string | undefined;

  const data = await listProducts(tenantId, { page, limit, categoryId, active, search, orderBy });
  res.json({ success: true, data });
});

// POST /api/empresa/products
router.post("/empresa/products", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;
  const userId = req.user!.id;

  try {
    const data = await createProduct(tenantId, userId, req.body);
    res.status(201).json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// GET /api/empresa/products/:id
router.get("/empresa/products/:id", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;

  try {
    const data = await getProduct(tenantId, req.params.id);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// PATCH /api/empresa/products/:id
router.patch("/empresa/products/:id", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;

  try {
    const data = await updateProduct(tenantId, req.params.id, req.body);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// DELETE /api/empresa/products/:id
router.delete("/empresa/products/:id", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;

  try {
    await softDeleteProduct(tenantId, req.params.id);
    res.json({ success: true, message: "Produto desativado com sucesso." });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// PATCH /api/empresa/products/:id/stock
router.patch("/empresa/products/:id/stock", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;
  const userId = req.user!.id;
  const { quantity, type, reason } = req.body;

  try {
    const data = await adjustStock(tenantId, req.params.id, userId, { quantity, type, reason });
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

export default router;
