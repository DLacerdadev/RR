import { Router, type IRouter } from "express";
import { authenticate } from "../../../middlewares/authenticate.js";
import { authorize } from "../../../middlewares/authorize.js";
import { listClienteOrders, getClienteOrder } from "./orders.service.js";

const router: IRouter = Router();
const authCliente = [authenticate, authorize("cliente")];

// GET /api/loja/orders
router.get("/loja/orders", ...authCliente, async (req, res): Promise<void> => {
  const { id: userId, tenantId } = req.user!;
  const page = parseInt((req.query.page as string) ?? "1") || 1;
  const limit = parseInt((req.query.limit as string) ?? "10") || 10;
  const status = req.query.status as string | undefined;

  const data = await listClienteOrders(tenantId!, userId, { page, limit, status });
  res.json({ success: true, data });
});

// GET /api/loja/orders/:orderId
router.get("/loja/orders/:orderId", ...authCliente, async (req, res): Promise<void> => {
  const { id: userId, tenantId } = req.user!;
  try {
    const data = await getClienteOrder(tenantId!, userId, req.params.orderId);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

export default router;
