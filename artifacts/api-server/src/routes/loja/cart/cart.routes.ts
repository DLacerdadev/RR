import { Router, type IRouter } from "express";
import { authenticate } from "../../../middlewares/authenticate.js";
import { authorize } from "../../../middlewares/authorize.js";
import { getCart, addCartItem, updateCartItem, removeCartItem, clearCart, checkout } from "./cart.service.js";

const router: IRouter = Router();
const authCliente = [authenticate, authorize("cliente")];

// GET /api/loja/cart
router.get("/loja/cart", ...authCliente, async (req, res): Promise<void> => {
  const { id: userId, tenantId } = req.user!;
  const data = await getCart(tenantId!, userId);
  res.json({ success: true, data });
});

// POST /api/loja/cart/items
router.post("/loja/cart/items", ...authCliente, async (req, res): Promise<void> => {
  const { id: userId, tenantId } = req.user!;
  try {
    const data = await addCartItem(tenantId!, userId, req.body);
    res.status(201).json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// PATCH /api/loja/cart/items/:itemId
router.patch("/loja/cart/items/:itemId", ...authCliente, async (req, res): Promise<void> => {
  const { id: userId, tenantId } = req.user!;
  try {
    const data = await updateCartItem(tenantId!, userId, req.params.itemId, req.body);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// DELETE /api/loja/cart/items/:itemId
router.delete("/loja/cart/items/:itemId", ...authCliente, async (req, res): Promise<void> => {
  const { id: userId, tenantId } = req.user!;
  try {
    const data = await removeCartItem(tenantId!, userId, req.params.itemId);
    res.json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

// DELETE /api/loja/cart
router.delete("/loja/cart", ...authCliente, async (req, res): Promise<void> => {
  const { id: userId, tenantId } = req.user!;
  const data = await clearCart(tenantId!, userId);
  res.json({ success: true, data });
});

// POST /api/loja/cart/checkout
router.post("/loja/cart/checkout", ...authCliente, async (req, res): Promise<void> => {
  const { id: userId, tenantId } = req.user!;
  try {
    const data = await checkout(tenantId!, userId, req.body ?? {});
    res.status(201).json({ success: true, data });
  } catch (err: unknown) {
    const e = err as { message?: string; code?: string; status?: number };
    res.status(e.status ?? 400).json({ success: false, error: e.message, code: e.code });
  }
});

export default router;
