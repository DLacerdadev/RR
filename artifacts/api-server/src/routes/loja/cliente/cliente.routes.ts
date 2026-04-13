import { Router, type IRouter } from "express";
import { authenticate } from "../../../middlewares/authenticate.js";
import { authorize } from "../../../middlewares/authorize.js";
import { registerCliente, loginCliente, getClienteProfile, updateClienteProfile } from "./cliente.service.js";

const router: IRouter = Router();
const authCliente = [authenticate, authorize("cliente")];

// POST /api/loja/:tenantSlug/register
router.post("/loja/:tenantSlug/register", async (req, res): Promise<void> => {
  const { tenantSlug } = req.params;
  const { name, email, password } = req.body;

  try {
    const data = await registerCliente(tenantSlug, { name, email, password });
    res.status(201).json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// POST /api/loja/:tenantSlug/login
router.post("/loja/:tenantSlug/login", async (req, res): Promise<void> => {
  const { tenantSlug } = req.params;
  const { email, password } = req.body;

  try {
    const data = await loginCliente(tenantSlug, { email, password });
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// GET /api/loja/me
router.get("/loja/me", ...authCliente, async (req, res): Promise<void> => {
  try {
    const data = await getClienteProfile(req.user!.id);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// PATCH /api/loja/me
router.patch("/loja/me", ...authCliente, async (req, res): Promise<void> => {
  const { name, password, currentPassword } = req.body;

  try {
    const data = await updateClienteProfile(req.user!.id, { name, password, currentPassword });
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

export default router;
