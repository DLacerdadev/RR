import { Router, type IRouter } from "express";
import { authenticate } from "../../../middlewares/authenticate.js";
import { authorize } from "../../../middlewares/authorize.js";
import { getStockSummary, getLowStockProducts } from "./stock.service.js";

const router: IRouter = Router();
const adminEmpresa = [authenticate, authorize("admin_empresa")];

// GET /api/empresa/stock/summary
router.get("/empresa/stock/summary", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;
  const data = await getStockSummary(tenantId);
  res.json({ success: true, data });
});

// GET /api/empresa/stock/low
router.get("/empresa/stock/low", ...adminEmpresa, async (req, res): Promise<void> => {
  const tenantId = req.user!.tenantId!;
  const threshold = parseInt((req.query.threshold as string) ?? "5") || 5;
  const data = await getLowStockProducts(tenantId, threshold);
  res.json({ success: true, data });
});

export default router;
