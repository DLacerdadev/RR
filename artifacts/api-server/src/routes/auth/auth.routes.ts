import { Router, type IRouter } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { registerUser, loginUser, refreshAccessToken, logoutUser } from "./auth.service.js";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";

const router: IRouter = Router();

// POST /api/auth/register
router.post("/auth/register", async (req, res): Promise<void> => {
  const { name, email, password, tenantSlug } = req.body;

  if (!name || !email || !password || !tenantSlug) {
    res.status(400).json({ success: false, error: "Campos obrigatórios: name, email, password, tenantSlug.", code: "MISSING_FIELDS" });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ success: false, error: "Senha deve ter pelo menos 6 caracteres.", code: "WEAK_PASSWORD" });
    return;
  }

  try {
    const result = await registerUser({ name, email, password, tenantSlug });
    res.status(201).json({ success: true, data: result });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// POST /api/auth/login
router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ success: false, error: "Email e senha são obrigatórios.", code: "MISSING_FIELDS" });
    return;
  }

  try {
    const result = await loginUser(email, password);
    res.json({ success: true, data: result });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 401).json({ success: false, error: e.message, code: e.code });
  }
});

// POST /api/auth/refresh
router.post("/auth/refresh", async (req, res): Promise<void> => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    res.status(400).json({ success: false, error: "refreshToken é obrigatório.", code: "MISSING_FIELDS" });
    return;
  }

  try {
    const result = await refreshAccessToken(refreshToken);
    res.json({ success: true, data: result });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 401).json({ success: false, error: e.message, code: e.code });
  }
});

// POST /api/auth/logout
router.post("/auth/logout", authenticate, async (req, res): Promise<void> => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    res.status(400).json({ success: false, error: "refreshToken é obrigatório.", code: "MISSING_FIELDS" });
    return;
  }

  await logoutUser(refreshToken);
  res.json({ success: true, message: "Logout realizado com sucesso." });
});

// GET /api/auth/me
router.get("/auth/me", authenticate, async (req, res): Promise<void> => {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, req.user!.id));

  if (!user) {
    res.status(404).json({ success: false, error: "Usuário não encontrado.", code: "NOT_FOUND" });
    return;
  }

  const { passwordHash: _, ...safeUser } = user;
  res.json({ success: true, data: safeUser });
});

export default router;
