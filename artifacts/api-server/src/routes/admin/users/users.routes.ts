import { Router, type IRouter } from "express";
import { authenticate } from "../../../middlewares/authenticate.js";
import { authorize } from "../../../middlewares/authorize.js";
import { listTenantUsers, createTenantUser, updateUser } from "./users.service.js";

const router: IRouter = Router();

const superAdmin = [authenticate, authorize("super_admin")];

// GET /api/admin/tenants/:tenantId/users
router.get("/admin/tenants/:tenantId/users", ...superAdmin, async (req, res): Promise<void> => {
  const tenantId = Array.isArray(req.params.tenantId) ? req.params.tenantId[0] : req.params.tenantId;

  try {
    const users = await listTenantUsers(tenantId);
    res.json({ success: true, data: users });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// POST /api/admin/tenants/:tenantId/users
router.post("/admin/tenants/:tenantId/users", ...superAdmin, async (req, res): Promise<void> => {
  const tenantId = Array.isArray(req.params.tenantId) ? req.params.tenantId[0] : req.params.tenantId;
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    res.status(400).json({ success: false, error: "Campos obrigatórios: name, email, password, role.", code: "MISSING_FIELDS" });
    return;
  }

  if (!["admin_empresa", "cliente"].includes(role)) {
    res.status(400).json({ success: false, error: "Role inválida. Use: admin_empresa ou cliente.", code: "INVALID_ROLE" });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ success: false, error: "Senha deve ter pelo menos 6 caracteres.", code: "WEAK_PASSWORD" });
    return;
  }

  try {
    const user = await createTenantUser(tenantId, { name, email, password, role });
    res.status(201).json({ success: true, data: user });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// PATCH /api/admin/users/:userId
router.patch("/admin/users/:userId", ...superAdmin, async (req, res): Promise<void> => {
  const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const { name, role, active } = req.body;

  try {
    const user = await updateUser(userId, { name, role, active });
    res.json({ success: true, data: user });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

export default router;
