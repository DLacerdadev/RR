import { Router, type IRouter } from "express";
import { getTenantBySlug, listPublicProducts, getPublicProduct, listPublicCategories } from "./catalog.service.js";

const router: IRouter = Router();

// GET /api/loja/:tenantSlug/products
router.get("/loja/:tenantSlug/products", async (req, res): Promise<void> => {
  const { tenantSlug } = req.params;

  try {
    const tenant = await getTenantBySlug(tenantSlug);
    const page = parseInt((req.query.page as string) ?? "1") || 1;
    const limit = parseInt((req.query.limit as string) ?? "20") || 20;
    const categoryId = req.query.category_id as string | undefined;
    const search = req.query.search as string | undefined;
    const orderBy = req.query.order_by as string | undefined;

    const data = await listPublicProducts(tenant.id, { page, limit, categoryId, search, orderBy });
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 500).json({ success: false, error: e.message, code: e.code });
  }
});

// GET /api/loja/:tenantSlug/products/:productId
router.get("/loja/:tenantSlug/products/:productId", async (req, res): Promise<void> => {
  const { tenantSlug, productId } = req.params;

  try {
    const tenant = await getTenantBySlug(tenantSlug);
    const data = await getPublicProduct(tenant.id, productId);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 500).json({ success: false, error: e.message, code: e.code });
  }
});

// GET /api/loja/:tenantSlug/categories
router.get("/loja/:tenantSlug/categories", async (req, res): Promise<void> => {
  const { tenantSlug } = req.params;

  try {
    const tenant = await getTenantBySlug(tenantSlug);
    const data = await listPublicCategories(tenant.id);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 500).json({ success: false, error: e.message, code: e.code });
  }
});

export default router;
