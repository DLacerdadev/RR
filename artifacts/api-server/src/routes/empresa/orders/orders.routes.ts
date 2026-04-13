import { Router, type IRouter } from "express";
import { authenticate } from "../../../middlewares/authenticate.js";
import { authorize } from "../../../middlewares/authorize.js";
import {
  getOrdersSummary,
  listEmpresaOrders,
  getEmpresaOrder,
  updateOrderStatus,
} from "./orders.service.js";

const router: IRouter = Router();
const adminEmpresa = [authenticate, authorize("admin_empresa")];

// GET /api/empresa/orders/summary — must be before /:orderId
router.get("/empresa/orders/summary", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;
  const data = await getOrdersSummary(tenantId);
  res.json({ success: true, data });
});

// GET /api/empresa/orders
router.get("/empresa/orders", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;
  const page = parseInt((req.query.page as string) ?? "1") || 1;
  const limit = parseInt((req.query.limit as string) ?? "20") || 20;
  const status = req.query.status as string | undefined;
  const dateFrom = req.query.date_from as string | undefined;
  const dateTo = req.query.date_to as string | undefined;
  const search = req.query.search as string | undefined;

  const data = await listEmpresaOrders(tenantId, { page, limit, status, dateFrom, dateTo, search });
  res.json({ success: true, data });
});

// GET /api/empresa/orders/:orderId
router.get("/empresa/orders/:orderId", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;
  try {
    const data = await getEmpresaOrder(tenantId, req.params.orderId);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// PATCH /api/empresa/orders/:orderId/status
router.patch("/empresa/orders/:orderId/status", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;
  const userId = req.user!.id;
  try {
    const data = await updateOrderStatus(tenantId, req.params.orderId, userId, req.body);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

export default router;
